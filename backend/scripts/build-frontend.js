import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.SKIP_FRONTEND_BUILD === "true") {
  console.log("Skipping frontend build (SKIP_FRONTEND_BUILD=true).");
  process.exit(0);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, "../../frontend");

if (!fs.existsSync(path.join(frontendDir, "package.json"))) {
  console.log("Frontend directory not found; skipping frontend build.");
  process.exit(0);
}

console.log("Installing frontend dependencies and building production bundle...");
execSync("npm install --include=dev --no-audit --no-fund", {
  cwd: frontendDir,
  stdio: "inherit",
});
execSync("npm run build", {
  cwd: frontendDir,
  stdio: "inherit",
});
console.log("Frontend production bundle ready at frontend/dist.");
