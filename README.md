# Our Loft

A cosy 3D home for two that runs in the browser and installs as an app on Android and iPhone.

- `public/` is the game.
- `src/worker.js` is the server (Cloudflare Workers with one Durable Object per home).
- Deploys with `npx wrangler deploy`. Connected to Cloudflare, it redeploys on every push to `main`.

Rooms, chat and invite links are stored on Cloudflare, never in this repository.
