// Dibuja los íconos de la app: un aro abierto y una llama. Uso: npm run icons
import sharp from "sharp";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#12100e"/>
  <g fill="none" stroke-linecap="round" stroke-width="12">
    <circle cx="256" cy="256" r="164" stroke="#2f2a25"/>
    <path d="M256 92a164 164 0 1 1-164 164" stroke="#c99a5b"/>
  </g>
  <path d="M268 158c4 46 54 70 54 128a66 66 0 0 1-132 0c0-30 16-48 32-66 2 16 8 26 20 32-6-36 4-70 26-94Z" fill="#d9d4cc"/>
</svg>`;

const files = [
  ["public/icons/icon-192.png", 192],
  ["public/icons/icon-512.png", 512],
  ["src/app/apple-icon.png", 180],
  ["src/app/icon.png", 64],
];

for (const [file, size] of files) {
  await sharp(Buffer.from(svg), { density: 200 }).resize(size).flatten({ background: "#12100e" }).png().toFile(file);
}
