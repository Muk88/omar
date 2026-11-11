/**
 * Entry point. cPanel → "Setup Node.js App" → Application startup file: app.js
 * (Passenger supplies PORT). Locally: `npm run dev`. On Vercel: serverless export.
 */
const { createApp } = require("./src/server");
const config = require("./src/config");

const app = createApp();

if (!config.isVercel && require.main === module) {
  app.listen(config.port, () => {
    console.log(`Hassan Omar website running on ${config.siteUrl} (port ${config.port})`);
  });
}

module.exports = app;
module.exports.default = app;
