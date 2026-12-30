# Amir Mohammad Moradi’s portfolio

A personal portfolio showcasing frontend engineering work, technical skills, and an interactive résumé with a downloadable PDF. The site is a static React application written in TypeScript, built with Vite, and hosted on GitHub Pages. Tests use Vitest and React Testing Library.

[Visit the portfolio](https://ammoradi.github.io/)

## Run locally

Use Node.js **22.22.2 or later in the 22.x series** and npm. The unit-test and build jobs use Node.js 22, and the locked jsdom dependency requires at least 22.22.2 on that release line.

From the repository root:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs the test suite once. |
| `npm run test:watch` | Reruns tests as files change. |
| `npm run test:ui` | Builds and serves the portfolio, then runs the desktop and mobile Playwright UI tests. |
| `npm run test:ui:all` | Runs all E2E tests. |
| `npm run test:ui:all -- portfolio.visual --update-snapshots` | Updates snapshot images. |
| `npm test -- --coverage` | Runs the suite with coverage and writes the HTML report to `coverage/index.html`. |
| `npm run knip` | Checks for unused files, exports, and dependencies. |
| `npm run build` | Type-checks the project and writes the production site to `dist/`. |
| `npm run preview` | Serves the production build locally after `npm run build`. |

For E2E tests, run `npx playwright install chromium` once after `npm install`. Run snapshot tests in the pinned CI image; see [snapshot testing instructions](docs/snapshot-testing.md).

## Update the résumé

To update the résumé, replace [public/Amir_Mohammad_Moradi_Resume.pdf](public/Amir_Mohammad_Moradi_Resume.pdf) with the new one-page PDF under the same filename. Regenerate the image used by the résumé preview and interactive cylinder. This step requires Python 3 with `pypdfium2` and `Pillow` installed:

```sh
python3 scripts/render-resume-preview.py
```

Commit the PDF and the regenerated [public/resume-preview.png](public/resume-preview.png) together.

## Update Impact screenshots

Replace the original PNG in `public/`. The build converts it to lossless WebP versions in `public/optimized/` and never changes the originals. The browser picks a version through `srcset`.

Set each image's widths in [src/utils/impact-image-widths.json](src/utils/impact-image-widths.json): the original width and exactly half of it. Other widths blur small text when the browser scales them. Leave out the half if its file is larger than the full one or looks softer on a real screen. If you change the first Bluefors screenshot or its widths, update the preload in `index.html` too; a unit test checks that they match.

## CI/CD

[CI](.github/workflows/ci.yml) runs Knip, the Test group (Unit Test, E2E Test, and Unit Test Coverage), and the production build on pull requests targeting `master`. Coverage comments for fork and Dependabot PRs are posted by the [coverage reporting workflow](.github/workflows/coverage-comment.yml). After a merge, [CD](.github/workflows/deploy.yml) runs the unit tests and build, uploads `dist/` as a Pages artifact, and deploys it to GitHub Pages. To redeploy manually, run the **CD** workflow from the repository’s **Actions** tab and select `master`.
