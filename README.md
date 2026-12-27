# Our Loft

A cosy 3D home for two that runs in the browser and installs as an app on Android and iPhone.

- `public/` is the game.
- `src/worker.js` is the server (Cloudflare Workers with one Durable Object per home).
- Deploys with `npx wrangler deploy`. Connected to Cloudflare, it redeploys on every push to `main`.

Rooms, chat and invite links are stored on Cloudflare, never in this repository.

## Code map

- `public/game.js` app logic, input, panels. `public/world.js` rooms, walls and paths. `public/furniture.js` and `public/toys.js` the catalogue. `public/avatar.js` characters.
- `public/camera.js` damped camera. `public/fx.js` particles, weather, bloom, light shafts. `public/physics.js` toys, using cannon-es (MIT).
- `public/net.js` connection to the server. `public/watch.js` watching videos together.
