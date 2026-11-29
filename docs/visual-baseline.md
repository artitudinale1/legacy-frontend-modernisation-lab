# Twenty Sixteen visual baseline

Playwright 1.65.1 compares PNG screenshots against the original Twenty Sixteen 3.9 theme with fixture version 2. Both generation and comparison use the digest-pinned Microsoft Playwright Noble image on Linux amd64 and its bundled headless Chromium. The browser uses a 900px viewport height, device scale factor 1, light mode, US English, and UTC. The viewport width is set per scenario. [Microsoft Artifact Registry](https://mcr.microsoft.com/en-us/product/playwright/tags)

## Generate and compare

Run these commands from the repository root with Docker Engine and Compose. The browser container uses host networking to reach WordPress at `127.0.0.1:18080`. Run on a Linux amd64 Docker host with the default lab site title and an unedited fixture import for results comparable to CI. If a previous validation project owns port 18080, stop its WordPress container before starting the functional project. Leave the port 8080 project running.

```bash
sha256sum --quiet -c docs/twentysixteen-original.sha256
bash scripts/functional-env.sh up
bash scripts/visual-test.sh compare
bash scripts/functional-env.sh down
```

The shutdown retains the isolated project's volumes. To generate the initial references or deliberately accept reviewed visual changes, start the same stack and run this command explicitly:

```bash
bash scripts/visual-test.sh update
```

Review the PNG changes in `tests/visual/snapshots/`, then run `compare`. Track the reference PNGs in Git. Comparison mounts the reference directory read-only and uses `--update-snapshots=none`. Missing references or screenshot differences fail the run. Actual, expected and diff images from failures, plus Playwright traces, go under the ignored `test-results/visual/` directory. The `verify` workflow reports `visual` separately and retains the required `functional` check.

## Screenshots and readiness

- Fixture index at 375, 800, 909, 910, and 1280px shows the responsive layout with menus at rest. Desktop hover exposes both levels of the header flyout. Mobile header and footer screenshots show both levels expanded.
- Image widths shows the wide and narrow inline images at 375px and 1280px. A separate desktop test moves both images below the meta with the same browser-only spacer used in the functional suite and waits for the theme's layout class. Aligned blockquotes and both image attachment pages have desktop references.
- The threaded-comments reference shows the reply form under the child comment. JavaScript-disabled references show expanded mobile navigation and desktop CSS hover.
- The suite waits for navigation, web fonts, image decoding including lazy images, and scenario-specific state changes before capture. Playwright disables animations, hides the caret, and waits for consecutive stable captures.
- Comparisons set both the per-pixel colour threshold and allowed differing pixel count to zero. The fixed browser, OS and rendering inputs allow the suite to start with zero tolerated differences under Playwright's comparator rules.

## Limitations

The screenshots cover selected fixture states in one browser and operating system. Comment and author avatar slots use a deterministic transparent image in place of remote Gravatar responses. Other off-origin requests are blocked. The image below the meta uses a browser-only spacer because the shipped wide image starts beside the meta. The references capture the existing theme behaviour, including its documented defects.

## Validation result

Generated 17 references for 17 tests on 29 November 2026. Three independent comparison runs in the pinned container passed all 17 tests at zero allowed differing pixels in 23.4, 26.3, and 23.7 seconds. Reference SHA-256 hashes matched before and after each run. The existing functional suite passed all 16 tests on the same WordPress stack. All 110 original-theme checksums matched. The added GitHub Actions job has yet to run on a hosted runner.
