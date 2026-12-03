# Techno Tigers · FTC 9581

A static, responsive website for the Ravenscroft Techno Tigers. White, black, and blue reflect the team's 2026–2027 white tiger identity. The supplied logo is preserved unchanged.

## Pages

Home, Team, Robot, Outreach, Season, Sponsors, Contact, Resource Hub, Open Source, Botfolio, and Gallery. Every page shares the same header and footer. Resources expands to the resource hub, open source, Botfolio, and gallery. Mobile navigation, gallery filters, enlarged photo previews, and FAQ disclosures work without a framework.

## Editing

1. Edit content and shared navigation in `scripts/build-site.mjs`.
2. Run `node scripts/build-site.mjs` to regenerate the 11 root HTML files.
3. Change the design in `styles.css` and interactions in `script.js`.
4. Add approved images to `images/`.

The generated HTML is committed directly; hosting does not need Node or a build step. Do not edit generated pages without updating the generator, or those changes will be replaced on the next build.

See `CONTENT_CHECKLIST.md` for the next roster, sponsor, contact, robot, and event details to add. Current-season placeholders are clearly labeled. Historical portfolio claims are labeled by season. There is no contact-form backend or payment collection; the existing social and Google Forms links are retained.

## Preview and checks

Run `node scripts/serve.mjs` and open `http://127.0.0.1:4173`. You can also open `index.html` directly. Google Fonts are optional; local fallback fonts are defined.

`node scripts/check-site.cjs` runs responsive checks with Playwright at 1440, 768, 390, and 320 pixels. Set `PLAYWRIGHT_MODULE` to an installed Playwright package and optionally `BROWSER_PATH` to a Chromium browser executable. Checks cover internal links, anchors, images, navigation, gallery filters/lightbox, FAQ interaction, and JavaScript errors. Screenshots and results go to `output/site-review/`.

## GitHub Pages

Serve the repository root from the chosen GitHub Pages branch. The site uses relative URLs and works at a domain root or a repository subpath. Push the generated HTML together with the stylesheet, JavaScript, and assets when ready to publish. Local research and generated review output are excluded from version control.
