# Our Loft

A cosy 3D home for two that runs in the browser and installs as an app on Android and iPhone.

- `public/` is the game.
- `src/worker.js` is the server (Cloudflare Workers with one Durable Object per home).
- Deploys with `npx wrangler deploy`. Connected to Cloudflare, it redeploys on every push to `main`.

Rooms, chat and invite links are stored on Cloudflare, never in this repository.

## Code map

- `public/game.js` app logic, input, panels. `public/world.js` rooms, walls and paths. `public/furniture.js` and `public/toys.js` the catalogue. `public/people.js` the realistic characters, built on `public/human-core.js` and the art in `public/human/`. `public/facemesh/` finds the points of a face for Match my face; the photo stays on the device.
- `public/camera.js` damped camera. `public/fx.js` particles, weather, bloom, light shafts. `public/physics.js` toys, using cannon-es (MIT).
- `public/net.js` connection to the server. `public/watch.js` watching videos together.

## Today

`public/today.js` is the daily question, selfies and drawing board. Days turn over at midnight in the time zone of whoever opened it first (`home/day`). Questions are in `public/questions.js`: only add to the end, so past days keep theirs. Selfies are stored in the home's own database on Cloudflare, never in this repository.

## Our things

`public/ours.js` is love notes, the calendar, memory wall, map, pet, garden, date jar, slow dance and Thinking of you. `public/ours3d.js` is how they look in the loft. `src/push.js` sends phone notifications; each home makes its own signing key and keeps it in its database.

## Credits

Map outlines: Natural Earth and US Census Bureau. Town names: GeoNames (CC BY 4.0). Character engine: HumanForge (MIT). Bodies, hair and clothes: MakeHuman community assets (CC0, see `public/human/CREDITS.md`). Face points: MediaPipe Face Mesh by Google (Apache 2.0).
