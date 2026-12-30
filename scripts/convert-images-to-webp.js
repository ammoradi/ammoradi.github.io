import { mkdir, readFile, rm } from 'node:fs/promises'
import sharp from 'sharp'

// Originals in public/ are read-only inputs. Converted files go to public/optimized/.
const impactWidths = JSON.parse(await readFile('src/utils/impact-image-widths.json', 'utf8'))

const images = [
  ...Object.entries(impactWidths).map(([name, widths]) => ({ name: `${name}.png`, widths })),
]

// Lossless unless an image explicitly opts out.
const lossless = { lossless: true, exact: true, effort: 6 }
const outputDirectory = 'public/optimized'
await rm(outputDirectory, { recursive: true, force: true })
await mkdir(outputDirectory, { recursive: true })

await Promise.all(
  images.flatMap(({ name, widths, options = lossless }) =>
    widths.map(async (width) => {
      const original = await sharp(`public/${name}`).metadata()
      // Round down: a taller file would shrink to fit its slot and shift the image sideways.
      const height = Math.floor((width * original.height) / original.width)
      return sharp(`public/${name}`)
        .resize({ width, height, fit: 'fill', withoutEnlargement: true })
        .webp(options)
        .toFile(`${outputDirectory}/${name.replace(/\.\w+$/, '')}-${width}.webp`)
    }),
  ),
)
