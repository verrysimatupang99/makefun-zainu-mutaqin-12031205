import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';

const botDir = resolve(process.env.MAKEFUN_BOT_DIR ?? '.');
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const sourceImage = join(botDir, 'assets', 'entry.png');
const targetImage = join(outputDir, 'entry.png');

function readPngSize(bytes: Buffer): { width: number; height: number } {
  const pngMagic = '89504e470d0a1a0a';
  if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== pngMagic) {
    throw new Error('assets/entry.png is not a PNG file');
  }
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

if (!existsSync(sourceImage)) {
  throw new Error(`missing source image: ${sourceImage}`);
}

const bytes = readFileSync(sourceImage);
const { width, height } = readPngSize(bytes);
if (width !== 1024 || height !== 1024) {
  throw new Error(`assets/entry.png must be 1024x1024, got ${width}x${height}`);
}
if (bytes.byteLength > 1_048_576) {
  throw new Error(`assets/entry.png is ${bytes.byteLength} bytes, over the 1 MiB cap`);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourceImage, targetImage);

const written = readFileSync(targetImage);
const sourceSha256 = createHash('sha256').update(bytes).digest('hex');
const writtenSha256 = createHash('sha256').update(written).digest('hex');
if (writtenSha256 !== sourceSha256) {
  throw new Error('entry.png copy verification failed');
}

console.log(`wrote ${targetImage} (${written.length} bytes, ${width}x${height}, sha256 ${writtenSha256})`);
