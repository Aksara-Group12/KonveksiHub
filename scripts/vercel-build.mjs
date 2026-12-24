import { execSync } from "node:child_process";

const run = (cmd) => {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
};

run("npx prisma generate");

const hasDbUrl = Boolean(process.env.DIRECT_URL || process.env.DATABASE_URL);
if (hasDbUrl) {
  console.log("Database URL detected, running prisma migrate deploy...");
  run("npx prisma migrate deploy");
} else {
  console.log("No DATABASE_URL/DIRECT_URL set; skipping prisma migrate deploy (portfolio/demo mode).");
}

run("npx next build");
