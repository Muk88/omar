/** Resets all content (not users or messages) to the starter content. Usage: npm run seed -- --force */
const { store } = require("../src/store");
const { seed } = require("../src/seed");

if (store.getDoc("pages").site && !process.argv.includes("--force")) {
  console.error("Content already exists. This would REPLACE all pages, news, events and projects.\nRun again with --force to confirm: npm run seed -- --force");
  process.exit(1);
}
seed();
console.log("Starter content loaded.");
