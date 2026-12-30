import { mkdir, rm } from 'node:fs/promises'
import sharp from 'sharp'

// Originals in public/ are read-only inputs. Generated files go to public/optimized/.
// Impact screenshots must match their originals pixel for pixel: full size and lossless.
const screenshotOptions = { lossless: true, exact: true, effort: 6 }

const images = [
  { name: 'bluefors-data-viewer.png', widths: [1300], options: screenshotOptions },
  { name: 'bluefors-system-control.png', widths: [1300], options: screenshotOptions },
  { name: 'bluefors-operation-path.png', widths: [1300], options: screenshotOptions },
  { name: 'alphasense-industry-monitoring.png', widths: [1320], options: screenshotOptions },
  { name: 'alphasense-expert-transcripts.png', widths: [1320], options: screenshotOptions },
  { name: 'alphasense-notebook.png', widths: [1920], options: screenshotOptions },
  { name: 'bookapo-mobile-app.png', widths: [620], options: screenshotOptions },
  { name: 'bookapo-web-home.png', widths: [1722], options: screenshotOptions },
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
