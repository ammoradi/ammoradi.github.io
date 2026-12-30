import { mkdir, rm } from 'node:fs/promises'
import sharp from 'sharp'

// Originals in public/ are read-only inputs. Generated files go to public/optimized/.
const images = [
  { name: 'bluefors-data-viewer.png', widths: [640] },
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
