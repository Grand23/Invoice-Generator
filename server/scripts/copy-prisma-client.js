const { cpSync } = require("node:fs");

cpSync("src/generated/prisma", "dist/server/src/generated/prisma", {
  recursive: true,
});
