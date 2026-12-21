import { rmSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const buildOutput = resolve(projectRoot, ".next-webpack");

if (!buildOutput.startsWith(`${projectRoot}${sep}`)) {
  throw new Error("Refusing to clean a build directory outside the project.");
}

// Next's standard output directory is a generated cache, so clear only this fixed project-local path.
rmSync(buildOutput, { recursive: true, force: true });
