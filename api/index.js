const { createApp } = require("../src/server");

// Vercel serverless function entrypoint
const app = createApp();

module.exports = app;
module.exports.default = app;
