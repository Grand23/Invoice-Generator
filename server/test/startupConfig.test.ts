import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";

test("production refuses missing or short JWT secrets", () => {
  for (const secret of [undefined, "short"]) {
    const childEnv: NodeJS.ProcessEnv = {
      PATH: process.env.PATH,
      NODE_ENV: "production",
      DOTENV_CONFIG_PATH: join(tmpdir(), "g-invoicer-no-dotenv-file"),
    };
    if (secret) childEnv.JWT_SECRET = secret;

    const result = spawnSync(
      process.execPath,
      ["-r", "tsx/cjs", "-e", "require('./src/config/env')"],
      { cwd: process.cwd(), env: childEnv, encoding: "utf8" },
    );

    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /JWT_SECRET/);
  }
});
