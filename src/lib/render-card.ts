import { createRequire } from 'node:module';
import { openSync, type Font } from 'fontkit';
import sharp from 'sharp';
import type { cover } from './share';

const require = createRequire(import.meta.url);
function font(path: string): Font {
  const face = openSync(require.resolve(path));
  if ('fonts' in face) throw new Error('Expected a single font');
  return face;
}

const sans = font('@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2');
const italic = font('@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2');
const ink = '#092858';
const blue = '#1146ac';

// Draw the local font outlines directly so CI and local builds use the same glyphs.
function line(text: string, face: Font, x: number, y: number, size: number) {
  const { glyphs, positions, advanceWidth } = face.layout(text);
  const scale = Math.min(size / face.unitsPerEm, 660 / advanceWidth);
  const color = face === sans ? ink : blue;
  let pen = 0;
  const paths = glyphs.map((glyph, i) => {
    const { xOffset, yOffset, xAdvance } = positions[i];
    const left = pen + xOffset;
    pen += xAdvance;
    return `<path transform="translate(${left} ${yOffset})" d="${glyph.path.toSVG()}"/>`;
  });
  return `<g transform="translate(${x} ${y}) scale(${scale} ${-scale})" fill="${color}"
    stroke="${color}" stroke-width="${face === sans ? 16 : 0}" stroke-linejoin="round">${paths.join('')}</g>`;
}

export async function renderCard({ heading, emphasis, illustration }: ReturnType<typeof cover>) {
  const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#fff7e8"/>
    ${line('Knebel & Knebel', sans, 150, 105, 38)}
    ${line(heading, sans, 74, 291, 110)}
    ${line(emphasis, italic, 74, 409, 122)}
    <path d="M80 505H1120" stroke="${ink}" stroke-opacity=".28" stroke-width="2"/>
    <circle cx="92" cy="563" r="12" fill="#f36321"/>
    ${line('knebel.inf.br', sans, 120, 574, 33)}
  </svg>`;
  const logo = await sharp('public/favicon.svg', { density: 144 }).resize(56).png().toBuffer();
  return sharp(Buffer.from(card))
    .composite([
      { input: logo, left: 80, top: 67 },
      { input: `public/servicos/${illustration}.webp`, left: 770, top: 123, blend: 'multiply' },
    ])
    .jpeg({ quality: 90, chromaSubsampling: '4:4:4' })
    .toBuffer();
}
