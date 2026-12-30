// The width in pixels of every picture that comes with the site, for the media library. Run at each build.
import { readdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const root = new URL("../public/", import.meta.url).pathname;
const sizes = {};
for (const name of readdirSync(root, { recursive: true }).sort()) {
  if (!/\.(jpg|jpeg|png|webp)$/.test(name)) continue;
  sizes[`/${name}`] = (await sharp(root + name).metadata()).width;
}
writeFileSync(new URL("../src/content/picture-sizes.json", import.meta.url), JSON.stringify(sizes, null, 1) + "\n");
