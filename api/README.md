# API Routes

Serverless handlers invoked by the Cloudflare Worker (`worker/index.js`) via `worker/vercelAdapter.js`:

- **`api/wix-contact.js`** (`POST /api/wix-contact`): Validates contact form input and submits to the primary (new) headless Wix site's Wix Forms endpoint using `WIX_CONTENT_CLIENT_ID`.
- **`api/testapi.js`** (`GET /api/testapi`): Lightweight health/diagnostics endpoint.
