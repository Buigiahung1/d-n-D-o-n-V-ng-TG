import fs from "node:fs";
import assert from "node:assert/strict";

const assets = fs.readdirSync("dist/assets").filter((name) => name.endsWith(".js"));
assert.ok(assets.length, "Build the frontend first");
const bundle = assets.map((name) => fs.readFileSync(`dist/assets/${name}`, "utf8")).join("\n");
for (const forbidden of ["minhanh@example.test", "admin@example.test", "Local-Browser-Password-2026", "SANDBOX_PAYMENT_SECRET", "DATABASE_URL="]) {
  assert.ok(!bundle.includes(forbidden), `Unexpected demo/server value in bundle: ${forbidden}`);
}
console.log("Production bundle: demo accounts, test password and server configuration names absent.");
