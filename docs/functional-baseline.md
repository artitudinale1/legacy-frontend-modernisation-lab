# Twenty Sixteen functional baseline

Playwright 1.65.1 drives Chromium against a fresh import of fixture version 2 on port 18080. Tests start unauthenticated and use isolated browser contexts. The `verify` workflow checks the recorded original-theme hashes, installs the locked dependencies and Chromium, and runs the same suite against the pinned Compose images.

## Coverage and fixture evidence

- The Primary menu renders in both header and footer. Its Fixture index → Image widths → Image attachments branch supports desktop header hover and Tab/Enter navigation, mobile button interactions in both menus, and current ancestor state on Image attachments. The Social menu supplies the second target of the header toggle's `aria-controls`. The viewport changes from 909px to 910px and back test visibility, ARIA removal, and restoration of the open state.
- Emulated touch covers the mobile header toggle, an expanded footer submenu toggle, and wide-screen tap-to-open, outside dismissal, and follow-on tap. With JavaScript disabled, the mobile header and footer expose the full menu and desktop pointer hover still opens the nested header links.
- The two sibling attachment pages exercise Right and Left navigation. The search field rendered on the attachments lets both keys move the caret without switching pages.
- The parent, child, and grandchild comments exercise reply on the child. The suite checks the form's new location and hidden parent ID plus restoration on cancel. It leaves the database unchanged.
- Aligned blockquotes exercises class assignment and removal across viewport sizes. Image widths supplies 1200px and 400px full-size images. The wide image starts beside the entry meta in the shipped fixture. The test inserts a spacer in its browser page and resizes so both images qualify by position, then checks the width threshold, caption class, and the wide image's horizontal expansion.
- Fixture index is the non-video control. The homepage and Video control post both render the video shortcode. Chromium checks successful requests for jQuery 3.7.1, jQuery Migrate 3.4.1, and the theme script on all three routes. Both video routes must request MediaElement and initialise its player. The fixture index must make no MediaElement script requests.

## Coverage gaps

- The image fixture has no naturally positioned wide image below the meta at the tested desktop width. The spacer covers that case without editing persisted content. There are no dedicated block-image width override, classic caption wrapper, or exact 840px boundary fixtures. Image width assertions cover the two shipped sizes.
- The footer primary menu is hidden at desktop widths by the theme. Footer interaction coverage uses the mobile layout. The footer social menu is flat.
- Touch runs in Chromium emulation. Physical devices, other browsers, video playback, comment submission and moderation, and the textarea variant of arrow-key suppression are outside this suite. No-JavaScript coverage exercises mobile link access and desktop pointer navigation.

## Existing original-theme defects

- Current-menu ancestor submenus open automatically on mobile while their buttons report `aria-expanded="false"`. Closing one on the first tap hides its submenu and changes the button to `aria-expanded="true"`. The baseline records the mismatch on the untouched theme.
- After the wide image qualifies for `below-entry-meta`, resizing to mobile removes the class from the image but leaves it on the adjacent caption. The baseline records the stale class.

## Local validation result

On 29 November 2026 a fresh Compose project installed WordPress, activated Twenty Sixteen 3.9, and imported fixture version 2. All 110 recorded theme checksums matched. The final Chromium run passed all 16 tests in 15.8 seconds with `CI=1`. Earlier runs exposed locator assumptions involving CSS-generated menu glyphs and the comment field label. Those test locators were corrected. The GitHub Actions workflow has yet to run on a hosted runner.
