import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const simDir = resolve(__dirname, "..");
const vendorDir = resolve(simDir, "vendor");
const threeBuildDir = resolve(simDir, "node_modules", "three", "build");
const threeLicensePath = resolve(simDir, "node_modules", "three", "LICENSE");

const filesToCopy = [
  { src: resolve(threeBuildDir, "three.module.min.js"), dest: resolve(vendorDir, "three.module.min.js") },
  { src: resolve(threeBuildDir, "three.core.min.js"), dest: resolve(vendorDir, "three.core.min.js") },
  { src: threeLicensePath, dest: resolve(vendorDir, "THREE_LICENSE.txt") }
];

export function syncVendor() {
  mkdirSync(vendorDir, { recursive: true });
  for (const { src, dest } of filesToCopy) {
    if (!existsSync(src)) {
      throw new Error(`Missing Three.js asset: ${src}. Run 'npm --prefix sim install' first.`);
    }
    copyFileSync(src, dest);
  }
  return filesToCopy.map((entry) => entry.dest);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const copied = syncVendor();
  console.log(`Synced ${copied.length} vendor files to ${vendorDir}`);
}
