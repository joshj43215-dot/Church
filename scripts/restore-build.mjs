import { existsSync } from "node:fs";
import { cp, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createBackup, getBackupRoot } from "./backup-build.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const restoreSource = args.includes("--source");
const requested = args.find((argument) => !argument.startsWith("--")) ?? "latest";

async function main() {
  const backupRoot = getBackupRoot();
  let id = requested;

  if (id === "latest") {
    id = (await readFile(path.join(backupRoot, "latest.txt"), "utf8")).trim();
  }

  if (!/^\d{8}-\d{6}$/.test(id)) {
    throw new Error(`Invalid backup id: ${id}`);
  }

  const source = path.join(backupRoot, id);
  if (!existsSync(source)) {
    throw new Error(`Backup not found: ${source}`);
  }

  await createBackup({ quiet: true });

  const nextSource = path.join(source, "build", ".next");
  const nextDestination = path.join(root, ".next");
  if (existsSync(nextSource)) {
    await rm(nextDestination, { recursive: true, force: true });
    await cp(nextSource, nextDestination, { recursive: true, force: true });
  }

  if (restoreSource) {
    const sourceRoot = path.join(source, "source");
    for (const item of ["src", "public", "scripts"]) {
      const itemSource = path.join(sourceRoot, item);
      const itemDestination = path.join(root, item);
      if (!existsSync(itemSource)) continue;
      await rm(itemDestination, { recursive: true, force: true });
      await cp(itemSource, itemDestination, { recursive: true, force: true });
    }

    for (const item of [
      "package.json",
      "package-lock.json",
      "next.config.ts",
      "tsconfig.json",
      "eslint.config.mjs",
      "postcss.config.mjs",
      "next-env.d.ts",
    ]) {
      const itemSource = path.join(sourceRoot, item);
      if (!existsSync(itemSource)) continue;
      await cp(itemSource, path.join(root, item), { force: true });
    }
  }

  console.log(`Restored: ${source}${restoreSource ? " (build + source)" : " (build only)"}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
