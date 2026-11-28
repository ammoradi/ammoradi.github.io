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

## Test and build

| Command | What it does |
| --- | --- |
| `npm test` | Runs the test suite once. |
| `npm run test:watch` | Reruns tests as files change. |
| `npm run test:ui` | Builds and serves the portfolio, then runs the desktop and mobile Playwright smoke tests. |
| `npm test -- --coverage` | Runs the suite with coverage and writes the HTML report to `coverage/index.html`. |
| `npm run knip` | Checks for unused files, exports, and dependencies. |
| `npm run build` | Type-checks the project and writes the production site to `dist/`. |
| `npm run preview` | Serves the production build locally after `npm run build`. |

### Browser tests

After installing the project dependencies, run `npx playwright install chromium` once, then run `npm run test:ui`. This works in PowerShell on Windows and checks navigation, theme switching, and the résumé against the production build.

The UI Test check compares screenshots of all three Impact stories, the header, Skills, the open résumé preview, Contact, and the footer in light and dark. Both the desktop and iPhone 17 profiles run in Chromium. The visual tests emulate reduced motion, which pauses the rotating gallery on load. For tall sections, Playwright keeps the header at the top of the page and captures the section from its document coordinates. Use the same pinned Linux image as CI to reproduce screenshot diffs or regenerate baselines. From PowerShell at the repository root:

```powershell
docker run --rm --platform linux/amd64 --ipc=host --mount "type=bind,source=$($PWD.Path),target=/work" --mount type=volume,target=/work/node_modules -w /work mcr.microsoft.com/playwright:v1.64.1-noble sh -c "npm ci && npm run test:ui:all"
```

For an intentional visual change, replace `npm run test:ui:all` in the Docker command with `npm run test:ui:all -- portfolio.visual --update-snapshots`. Review and commit the reference images in `e2e/portfolio.visual.spec.ts-snapshots/`. CI compares against those images and uploads traces and screenshot diffs from the ignored `test-results/` directory under **Artifacts** when a test fails.

## Update the résumé

To update the résumé, replace [public/Amir_Mohammad_Moradi_Resume.pdf](public/Amir_Mohammad_Moradi_Resume.pdf) with the new one-page PDF under the same filename. Regenerate the image used by the résumé preview and interactive cylinder. This step requires Python 3 with `pypdfium2` and `Pillow` installed:

```sh
python3 scripts/render-resume-preview.py
```

Commit the PDF and the regenerated [public/resume-preview.png](public/resume-preview.png) together.

## CI/CD

[Test](.github/workflows/ci.yml) groups Unit Test, UI Test, and Unit Test Coverage on pull requests targeting `master`. Coverage comments for fork and Dependabot PRs are posted by the [coverage reporting workflow](.github/workflows/coverage-comment.yml). [CI](.github/workflows/validate.yml) runs Knip and the production build. After a merge, [CD](.github/workflows/deploy.yml) runs the unit tests and build, uploads `dist/` as a Pages artifact, and deploys it to GitHub Pages. To redeploy manually, run the **CD** workflow from the repository’s **Actions** tab and select `master`.
