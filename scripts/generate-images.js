import { mkdir, readFile, rm } from 'node:fs/promises'
import sharp from 'sharp'

// Originals in public/ are read-only inputs. Generated files go to public/optimized/.
const impactWidths = JSON.parse(await readFile('src/utils/impact-image-widths.json', 'utf8'))

const images = [
  ...Object.entries(impactWidths).map(([name, widths]) => ({
    name: `${name}.png`,
    widths,
    // Keep small text and thin colored lines crisp.
    options: { quality: 90, smartSubsample: true },
  })),
]

const outputDirectory = 'public/optimized'
await rm(outputDirectory, { recursive: true, force: true })
await mkdir(outputDirectory, { recursive: true })

await Promise.all(
  images.flatMap(({ name, widths, options = { quality: 80 } }) =>
    widths.map((width) =>
      sharp(`public/${name}`)
        .resize({ width, withoutEnlargement: true })
        .webp(options)
        .toFile(`${outputDirectory}/${name.replace(/\.\w+$/, '')}-${width}.webp`),
    ),
  ),
)
