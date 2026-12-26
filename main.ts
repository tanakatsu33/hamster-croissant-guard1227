import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function resolvePaths() {
  // Resolve the bundled asset relative to this module, not the working directory.
  const source = resolve(dirname(fileURLToPath(import.meta.url)), "entry.png");
  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
  return { source, outputDir, destination: resolve(outputDir, "entry.png") };
}

const { source, outputDir, destination } = resolvePaths();

if (!existsSync(source)) {
  throw new Error(`Source asset does not exist: ${source}`);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, destination);

const size = statSync(destination).size;
if (size < 1 || size > 1048576) {
  throw new Error(`Output size must be between 1 and 1048576 bytes; got ${size}`);
}

// Validate the copied PNG without decoding or modifying its bytes.
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
const output = readFileSync(destination);
if (!pngSignature.every((byte, index) => output[index] === byte)) {
  throw new Error("Output does not have a valid PNG signature");
}
