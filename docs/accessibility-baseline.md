# Twenty Sixteen accessibility baseline

The baseline runs against the unmodified Twenty Sixteen 3.9 theme and fixture version 2 at port 18080. Playwright 1.65.1 and axe-core 4.14.1 run in the same digest-pinned Ubuntu Noble Chromium image as the visual suite. The desktop viewport is 1280×900. Mobile checks use a 390px viewport and desktop Chromium input semantics. Remote avatar URLs receive a transparent image and other off-origin requests are blocked for repeatability.

## Run locally

From the repository root on Linux amd64 with Node.js 24, Docker Engine, and Compose:

```bash
sha256sum --quiet -c docs/twentysixteen-original.sha256
npm ci
bash scripts/functional-env.sh up
bash scripts/accessibility-test.sh
bash scripts/functional-env.sh down
```

The browser container uses host networking to reach the isolated stack. If port 18080 is occupied by a previous validation project, stop only that project's WordPress container first. The shutdown command retains volumes. Use `bash scripts/accessibility-test.sh --grep 'nested header'` to reproduce an individual scenario. Full axe JSON, including passing rules, violations, affected HTML and selectors, and incomplete checks, is written under `test-results/accessibility/`. Failed Playwright checks also retain traces there. The separate `accessibility` job in `verify` uploads these files. The `functional` and `visual` jobs keep their existing commands.

## Scope and regression gate

The suite uses the default axe rules, including WCAG and best-practice rules. Every serious or critical affected node fails the gate. A finding's node impact takes precedence over the rule impact when supplied. There are no suppressed rules, excluded DOM regions, or existing serious or critical exceptions. Lower-impact violations still appear in the logs and reports.

Axe scans cover the homepage with the video player, the fixture index with closed and expanded desktop and mobile navigation, expanded footer and current-ancestor menus, both inline image layouts, both image attachment pages and two threaded-comment states. Two keyboard checks use genuinely disabled JavaScript. Axe injection requires JavaScript, so these fallback states have Playwright interaction coverage rather than axe results.

The functional job already checks desktop Tab and Enter through nested menus, mobile header and footer toggle labels and state, the 909/910px ARIA transition, attachment arrow keys and input suppression, and reply form relocation and cancellation. This phase adds the desktop skip link and its Tab destination, mobile menu opener focus and the next Tab stop, fixture image and attachment-link accessible names, reply focus, and fallback keyboard behaviour.

## Automated findings

The clean run produced 13 axe reports. One distinct violation occurred in 10 scenarios:

- `landmark-unique` (moderate, axe best practice). The complementary landmark `aside#content-bottom-widgets` and related `aside#secondary` both lack distinguishing accessible names. Reproduce on `/fixture-index/` at 1280px or 390px with menus closed or expanded. It also occurs on `/image-widths/` at both widths, on `/image-attachments/` with the mobile ancestors expanded, and in both threaded-comment states. The homepage and two attachment detail pages returned zero axe violations in the states sampled.

The reports also contain incomplete results. These need human review before assigning a pass or violation:

- `color-contrast` (serious if confirmed) includes `#wp-block-search__input-1`, the search button, the Fixture index menu link, the reply fields and some root-level results.
- On the homepage, `video-caption` (critical if confirmed) points at the MediaElement video. `aria-allowed-role` (minor if confirmed) points at `.mejs-volume-slider`.

## Existing keyboard and ARIA findings

- In repeated 390px fixture-index loads, the Menu button `#menu-toggle` sometimes lacks `aria-controls` before a viewport resize. This was observed in reports for both the closed header and the open footer. The functional breakpoint test exercises the attribute after a resize.
- On `/image-attachments/` at 390px, open the header menu. The current ancestors for Fixture index and Image widths reveal their child lists while their buttons report `aria-expanded="false"`. The first tap to close the Image widths branch sets `aria-expanded="true"` while hiding the list. The functional suite already records the mismatch.
- On `/fixture-index/` at 1280px with JavaScript disabled, Tab from Home through Fixture index to About. The About link takes keyboard focus offscreen. Pointer hover still exposes the nested menu. No axe rule result is available for this browser mode.
- On `/threaded-comments/` at 390px, activate **Reply to Fixture Reply**. Focus moves to `#comment`. Activating **Cancel reply** hides the focused cancel link and leaves focus on `body`. The original WordPress reply behaviour is preserved. The automated check records that focus does not return to the triggering Reply link.

## Manual checks still required

- Use NVDA with Firefox or Chrome, and VoiceOver with Safari on macOS and iOS. Read through the landmarks and page headings, then verify navigation toggle announcements, submenu labels, current page and expanded states, and navigation with JavaScript disabled.
- Check visible focus, focus order and scrolling from the skip link through the header, main content, sidebar and footer. Verify whether the original offscreen focus and reply cancellation behaviour are understandable using keyboard and screen-reader feedback.
- Verify image alternative text for purpose and context, the relationship of captions to images, and the discoverability of attachment previous and next controls.
- Review the names and purpose of the repeated landmarks, link names in context, and contrast around backgrounds or interactive states that axe marks incomplete. Check text zoom, reflow, forced colours, and touch with a real device.
- Check announce-and-focus behaviour when moving or cancelling the reply form. Validate form instructions and errors, and verify the video controls, caption need and availability, and keyboard playback. Automated results cover the sampled routes and states only and cannot establish WCAG conformance.


## Validation result

On 29 November 2026 all 15 accessibility tests passed in the pinned container. The 13 axe scans reported zero serious or critical violations and 10 occurrences of the same moderate landmark finding. A temporary browser-only image without alternative text produced `image-alt` at critical impact and failed the gate as intended. The probe was removed before the clean run. The existing functional and visual suites also passed all 16 and 17 tests respectively. All 110 original-theme checksums matched. The new GitHub Actions job has yet to run on a hosted runner.
