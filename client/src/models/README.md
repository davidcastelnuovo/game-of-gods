# models: Blockbench models and one animation player

Every animated character in the game is a Blockbench model in the Bedrock format:

- geometry: `media/models/<group>/<name>.geo.json`
- animations, shared by every model with the same skeleton ("rig"): `media/models/animations/<rig>.animation.json`
- colours: `media/models/<group>/skins.js` (bone name → palette colour, plus the face drawn on the head)

Open any of these files in [Blockbench](https://web.blockbench.net) (File → Open Model, then
Animation → Import Animations), edit by eye, save, and the game picks it up. Nothing here is code-generated at run time.

## The six animations

Every rig has the same six names: `idle`, `walk`, `run`, `attack`, `hit`, `die`.
`hit` and `attack` play once and return to moving, `die` holds its last frame.

## Rigs and bone names

Animations find bones by name, so a model only needs to name its bones the way its rig expects.
A model can use several rigs; later rigs override earlier ones for the same bone.

| rig | bones it animates |
|---|---|
| quadruped | root, body, head, tail, leg_fl, leg_fr, leg_bl, leg_br |
| biped | root, body, head, arm_l, arm_r, leg_l, leg_r, tail |
| flyer | root, body, head, tail, leg_l, leg_r |
| wings | wing_l, wing_r, wing_l_tip, wing_r_tip (added on top of flyer, quadruped…) |
| swimmer | root, body, tail, tail_fin, fin_l, fin_r |
| kraken | root, body, head, tentacle_0…7, tentacle_0_tip…7_tip |

`root` sits on the ground at 0,0,0 and holds everything; the model faces north (-Z) like every Blockbench entity.

## Code

| file | job |
|---|---|
| `library.js` | finds every geo/animation file once (Vite glob) |
| `geometry.js` | Bedrock geo.json → bones and cube meshes (Blockbench axis rules) |
| `skin.js` | pixel textures and per-model materials from the skin colours |
| `anim-clips.js` | Bedrock animation.json → sampled clips |
| `anim-player.js` | plays one clip per rig, cross-fades between names |
| `index.js` | `createModel(group, name, opts)` → `{ object, bones, player, materials }` |
