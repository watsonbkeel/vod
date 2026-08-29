import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const backupLib = require("../scripts/vod-backup-lib.cjs") as {
  parsePostgresPortFromArgs: (args: string[]) => number;
};

test("discovers the postgres port from docker command arguments", () => {
  assert.equal(backupLib.parsePostgresPortFromArgs(["-c", "port=15432", "-c", "listen_addresses=127.0.0.1"]), 15432);
  assert.equal(backupLib.parsePostgresPortFromArgs(["-p", "15433"]), 15433);
  assert.equal(backupLib.parsePostgresPortFromArgs(["-c", "listen_addresses=127.0.0.1"]), 5432);
});
