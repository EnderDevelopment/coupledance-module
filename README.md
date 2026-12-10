# Couples Addon (Minecraft Bedrock Edition)

Couples Addon is a wholesome couples add-on for Minecraft Bedrock Edition that lets two players pair up and share small love-themed moments and buffs. It adds four craftable items — an Engagement Ring, a Hug Token, a Dance Controller and a Hand Holding Charm — plus a shared-bed respawn bonus, built entirely with behavior-pack scripting, custom recipes and a matching resource pack.

## Install

1. Obtain the packaged `couples.mcaddon` file (zip together the `couples_BP` and `couples_RP` folders and rename to `.mcaddon`).
2. On any device with Minecraft Bedrock Edition, open the `.mcaddon` file. Both the behavior pack and resource pack are imported automatically.
3. Edit your world settings and activate **both** the "Couples Addon" behavior pack and the "Couples Addon Resources" resource pack.
4. Enable the "Beta APIs" experiment if your game version requires it for `@minecraft/server` 2.9.0.
5. Note: the resource pack registers four item icons, but the PNG texture files must be added by hand at `textures/items/couples_ring.png`, `couples_hug.png`, `couples_dance.png` and `couples_hands.png` (16x16 PNGs). Until then items show the missing-texture placeholder.

## Use

- **Engagement Ring** — craft with 4 gold ingots + 1 diamond (shaped, crafting table). Stand within 5 blocks of your partner and use it: a proposal is announced server-wide, both players get Hero of the Village (5 minutes), hearts and a level-up sound. The ring is consumed.
- **Hug Token** — craft with 1 apple + 1 sweet berries (shapeless, yields 2). Use within 5 blocks of your partner: hearts burst on both, both get Regeneration II and Absorption (10 seconds) and a soft sound plays.
- **Dance Controller** — craft with a note block + 2 gold ingots + string (shaped). Use to start a 6-second dance with heart and music-note particles and a music disc sound (uses `record.13`; you can add a custom romantic track by adding your own `.ogg` sound file to the resource pack).
- **Hand Holding Charm** — craft with 4 string + 1 leather (shaped). Use near your partner to pair up; while paired you are gently pulled toward each other if you drift more than 6 blocks apart. Use again to let go.
- **Shared bed bonus** — when you respawn within 16 blocks of your paired partner, you get a short Regeneration buff with a friendly message.

The add-on is family-friendly: no adult content. Only features actually implemented by the scripts, recipes and pack files are described above.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/68647635-30a1-475c-99fb-ef483db4bfa8?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=68647635-30a1-475c-99fb-ef483db4bfa8
