/**
 * Entry point. cPanel → "Setup Node.js App" → Application startup file: app.js
 * (Passenger supplies PORT). Locally: `npm run dev`.
 */
const { createApp } = require("./src/server");
const config = require("./src/config");

const app = createApp();
app.listen(config.port, () => {
  console.log(`Hassan Omar website running on ${config.siteUrl} (port ${config.port})`);
});
