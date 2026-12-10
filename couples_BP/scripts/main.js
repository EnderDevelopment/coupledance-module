// Couples Addon - wholesome couples mechanics
import { world, system, ItemStack, EquipmentSlot } from "@minecraft/server";

const HUG_RADIUS = 5;
const TETHER_RADIUS = 6;
const TETHER_PULL_SPEED = 0.35;
const TICKS_PER_CHECK = 10;

// ----- helpers -----

function getTargetedPlayer(player, radius) {
  let closest = null;
  let closestDist = radius;
  for (const other of world.getPlayers()) {
    if (other.id === player.id) continue;
    if (other.dimension.id !== player.dimension.id) continue;
    const dist = Math.sqrt(
      Math.pow(other.location.x - player.location.x, 2) +
      Math.pow(other.location.y - player.location.y, 2) +
      Math.pow(other.location.z - player.location.z, 2)
    );
    if (dist < closestDist) {
      closestDist = dist;
      closest = other;
    }
  }
  return closest;
}

function getHeldItem(player) {
  const equippable = player.getComponent("minecraft:equippable");
  if (!equippable) return null;
  return equippable.getEquipment(EquipmentSlot.Mainhand);
}

function heartsBurst(player) {
  try {
    player.dimension.spawnParticle("minecraft:heart_particle", {
      x: player.location.x,
      y: player.location.y + 1.5,
      z: player.location.z
    });
  } catch (e) { /* particle unavailable on some versions */ }
}

function playSoundAt(player, soundId) {
  try {
    player.playSound(soundId);
  } catch (e) { /* sound not found */ }
}

// ----- hug -----

function doHug(player) {
  const partner = getTargetedPlayer(player, HUG_RADIUS);
  if (!partner) {
    player.sendMessage("No one close enough to hug. Stand next to your partner!");
    return;
  }
  heartsBurst(player);
  heartsBurst(partner);
  playSoundAt(player, "random.orb");
  playSoundAt(partner, "random.orb");
  player.addEffect("regeneration", 200, { amplifier: 1, showParticles: false });
  partner.addEffect("regeneration", 200, { amplifier: 1, showParticles: false });
  player.addEffect("absorption", 200, { amplifier: 0, showParticles: false });
  partner.addEffect("absorption", 200, { amplifier: 0, showParticles: false });
  player.sendMessage("You hugged " + partner.name + "! Feel the love (Regeneration + Absorption).");
  partner.sendMessage(player.name + " hugged you!");
}

// ----- dance -----

const danceTimers = new Map();

function startDance(player) {
  if (danceTimers.has(player.id)) {
    player.sendMessage("You are already dancing!");
    return;
  }
  player.sendMessage(player.name + " starts dancing with their partner!");
  playSoundAt(player, "record.13");
  let ticks = 0;
  const maxTicks = 120; // 6 seconds of dancing
  const interval = system.runInterval(() => {
    ticks++;
    if (ticks % 5 === 0) {
      heartsBurst(player);
      try {
        player.dimension.spawnParticle("minecraft:music_note_particle", {
          x: player.location.x + (Math.random() - 0.5),
          y: player.location.y + 1.8,
          z: player.location.z + (Math.random() - 0.5)
        });
      } catch (e) { /* particle may be missing */ }
    }
    if (ticks >= maxTicks) {
      system.clearRun(interval);
      danceTimers.delete(player.id);
      player.sendMessage("What a lovely dance!");
    }
  }, 1);
  danceTimers.set(player.id, interval);
}

// ----- engagement ring -----

function propose(player) {
  const partner = getTargetedPlayer(player, HUG_RADIUS);
  if (!partner) {
    player.sendMessage("Stand next to your partner to propose!");
    return;
  }
  const equippable = player.getComponent("minecraft:equippable");
  if (equippable) {
    const slot = equippable.getEquipment(EquipmentSlot.Mainhand);
    if (slot && slot.typeId === "couples:engagement_ring") {
      if (slot.amount > 1) {
        slot.amount -= 1;
        equippable.setEquipment(EquipmentSlot.Mainhand, slot);
      } else {
        equippable.setEquipment(EquipmentSlot.Mainhand, undefined);
      }
    }
  }
  heartsBurst(player);
  heartsBurst(partner);
  playSoundAt(player, "random.levelup");
  playSoundAt(partner, "random.levelup");
  player.addEffect("hero_of_the_village", 6000, { amplifier: 0, showParticles: false });
  partner.addEffect("hero_of_the_village", 6000, { amplifier: 0, showParticles: false });
  world.sendMessage(player.name + " proposed to " + partner.name + "! Congratulations!");
}

// ----- hand holding tether (pair up, gentle pull toward partner) -----

const pairs = new Map(); // playerId -> partnerId

function pairUp(player) {
  const partner = getTargetedPlayer(player, HUG_RADIUS);
  if (!partner) {
    player.sendMessage("Stand next to your partner to hold hands.");
    return;
  }
  pairs.set(player.id, partner.id);
  pairs.set(partner.id, player.id);
  player.sendMessage("You are now holding hands with " + partner.name + ". Use the charm again to let go.");
  partner.sendMessage(player.name + " is holding your hand.");
}

function unpair(player) {
  const partnerId = pairs.get(player.id);
  pairs.delete(player.id);
  if (partnerId) {
    pairs.delete(partnerId);
    const partner = world.getPlayers().find(p => p.id === partnerId);
    if (partner) partner.sendMessage(player.name + " let go of your hand.");
  }
  player.sendMessage("You let go of your partner's hand.");
}

function tetherTick() {
  for (const [playerId, partnerId] of pairs) {
    const player = world.getPlayers().find(p => p.id === playerId);
    if (!player) continue;
    const partner = world.getPlayers().find(p => p.id === partnerId);
    if (!partner) continue;
    if (player.dimension.id !== partner.dimension.id) continue;
    const dx = partner.location.x - player.location.x;
    const dy = partner.location.y - player.location.y;
    const dz = partner.location.z - player.location.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dist > TETHER_RADIUS) {
      const len = Math.max(dist, 0.001);
      player.applyKnockback(
        { x: (dx / len) * TETHER_PULL_SPEED, z: (dz / len) * TETHER_PULL_SPEED },
        Math.min(dy / len * 0.3, 0.4)
      );
    }
  }
}

// ----- item use handling -----

world.afterEvents.itemUse.subscribe((event) => {
  const player = event.source;
  const item = event.itemStack;
  if (!item) return;
  system.run(() => {
    switch (item.typeId) {
      case "couples:hug_token":
        doHug(player);
        break;
      case "couples:dance_controller":
        startDance(player);
        break;
      case "couples:engagement_ring":
        propose(player);
        break;
      case "couples:hand_tether":
        if (pairs.has(player.id)) {
          unpair(player);
        } else {
          pairUp(player);
        }
        break;
    }
  });
});

// ----- shared bed bonus -----

world.afterEvents.playerSpawn.subscribe((event) => {
  if (!event.initialSpawn) return;
  const player = event.player;
  system.runTimeout(() => {
    const partnerId = pairs.get(player.id);
    if (!partnerId) return;
    const partner = world.getPlayers().find(p => p.id === partnerId);
    if (!partner) return;
    // small buff when respawning near your partner
    const dist = Math.sqrt(
      Math.pow(partner.location.x - player.location.x, 2) +
      Math.pow(partner.location.z - player.location.z, 2)
    );
    if (dist < 16) {
      player.addEffect("regeneration", 100, { amplifier: 0, showParticles: false });
      player.sendMessage("Waking up near " + partner.name + " feels great! (Regeneration)");
    }
  }, 40);
});

// ----- main loop -----

system.runInterval(() => {
  tetherTick();
}, TICKS_PER_CHECK);

world.sendMessage("Couples Addon loaded! Craft an Engagement Ring, Hug Token, Dance Controller or Hand Holding Charm.");
