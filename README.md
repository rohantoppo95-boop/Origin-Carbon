# Origin Carbon

A six-page React and Three.js field journey. Anime.js handles page transitions and editorial reveals. Standard scroll input drives the camera. Left and right arrow keys step through the homepage. The site follows the device’s reduced motion preference and has no floating playback controls. Drag or focus a model and use the arrow keys to rotate it.

## Development

Use Node.js 24 or later and npm. Run `npm ci`, then `npm run dev`. Run `npm run build` before `npm test`. Vite builds browser assets into dist/client. The build script writes a Worker to dist/server/index.js for the six routes and the enquiry endpoint.

- Edit the route list, social profiles, captions and model chapters in src/story.js. The previous URLs for About Us, Growth and People remain available as aliases.
- Edit navigation in src/main.jsx and the shared footer, credits and contact form in src/Shared.jsx. Article text lives in src/Article.jsx and its procedural illustrations in src/Panorama.jsx.
- The homepage is 7,896 CSS pixels tall at the 1,522 pixel reference width, including the measured footer. Edit the nine camera positions and portrait framing in src/land/journey.js, and the detailed farm props in src/land/village.js. Our Approach and Growth share src/Exhibition.jsx, with Three.js camera motion in src/land/stage.js and models in materials.js and plots.js. The terrain and crops are constructed in src/land/foothills.js and src/land/farm.js. The cart and study models have their own modules.
- The homepage prefers a dedicated worker with an OffscreenCanvas and falls back to the browser thread when needed. The renderer uses Three.js WebGL2 where available. The software renderer projects the same vertex-coloured meshes when hardware acceleration is unavailable.
- To add a database column, update db/schema.ts and generate a new migration using `npm run db:generate`. Never edit deployed migrations.

## Enquiries

The hosted form writes to the private D1 table named enquiries. Only the submit endpoint is exposed. There is no public endpoint for reading entries and no email forwarding. The Register interest button opens the People form with a suggested message. The owner can review enquiries in the site's data view. Development writes only to a separate local SQLite file. Test data is excluded from deployment.

## Public copy and sources

The work is in field discovery. Verify the copy, contact arrangements and privacy wording before opening access. Detailed survey data is omitted. Illustrative models do not represent existing operations.

- [Farmer Riding Bullock Cart](https://sketchfab.com/3d-models/farmer-riding-bullock-cart-2127d7061b0f47fab3643c1ca7896d04) by [bhagathgoud](https://sketchfab.com/bhagathgoud), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source supplied by the project owner. Geometry reduced, image textures removed, materials recoloured and cart fittings, cargo and wheels modelled for this experience.
- The wordmark is a single custom type glyph traced from the supplied Origin Carbon lockup. The only raster artwork served by the site is the founder portrait and the supplied InHUB logo. The charcoal mesh is generated from the cut-out photograph by sampling the outline and colours, with estimated depth and individual modelled fragments. The original is not shipped. To regenerate it with pngjs installed in a development checkout, run `node scripts/biochar.mjs path-to-cutout.png`. The shared footer credits both third-party models.
- [Farmer](https://sketchfab.com/3d-models/farmer-876557b9b42c4803b968b7a6f1bb23f0) by [svgmishra95](https://sketchfab.com/svgmishra95), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Provided by the project owner. Arms and stance adapted, textures converted to vertex colours and tool added.
- Poppins is self-hosted via Fontsource. See public/licenses/Poppins.txt. Flecha Test L Medium is the supplied test file for private design review. Headings fall back to Georgia or the system serif for punctuation outside its character set. Replace it with the licensed webfont in public, index.html and src/style.css and update the deployment test before public launch.
