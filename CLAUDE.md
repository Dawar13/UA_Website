# Utopian Autonomy: company website

Project context for Claude Code. Read this file fully before writing any code. When this file and a later instruction from the founder disagree, the founder's instruction wins, and this file must be updated in the same change so it stays the source of truth.

---

## 1. What we are building

A single-page marketing website for Utopian Autonomy, a company building intelligence software for manufacturers. The core product is a Drawing Intelligence Engine: it reads engineering drawings, extracts everything inside them, structures it, and uses it across procurement, estimation and quotation, cost and rework reduction, and process optimisation.

This is version 1. One home page of ten sections, plus one detail page (`/integrations`), with the founder's supplied films, photographs and drawings, and real copy.

**Founder changes after the first draft of this file** (these override anything below that disagrees, and the sections below have been updated to match):
- Real images replace generated placeholders: four hero photographs, four engineering drawings, and the footer image. See section 8.
- A new section, `02 / ARCHITECTURE`, sits between What we do and How it works: a scroll-driven exploded view of the four layers of the system (data, semantic understanding, agents, value). See section 6.3. Its visual language comes from the two inspiration images in `assets-src/` (an exploded axonometric layer diagram and a dense columnar data chart).
- Section labels are renumbered 01 to 07 to include it. Copy should be dense and exact, like a specification sheet.

**Founder changes, second round** (same rule: they override anything below, and the sections below have been updated to match):
- A second wedge, machine vision for quality assurance: a new section `05 / MACHINE VISION` between the Engine and Deployment (section 6.6), a `Vision` nav link, and quality assurance added to the platform diagram as an input (`Line camera images`) and a fifth outcome. Labels are now 01 to 08.
- Five new hero photographs replace the previous four (section 8).
- The footer image fills the whole footer, with the footer content set on top of it (section 6.10).
- The Architecture stage is one composed sheet that fits inside the frame while pinned, with nothing moving as the layers change (section 6.3).
- Less space between each section label and its heading, on every section; headings slightly larger (sections 5.2 and 5.3).
- How it works: a tighter gap between the heading and the steps, and the steps appear quickly from left to right (section 6.4).
- The cursor grid crosshair is a pair of fine lines on each axis (section 7).
- Layouts are checked first at the founder's real viewport, about 1468 by 708 CSS px (a laptop at 125% scaling, with browser chrome), as well as the sizes in section 9.

**Founder changes, mobile round** (same rule):
- The phone view is designed in its own right, from hero to footer, not just stacked. Phones are checked first at the founder's Android viewport, 360 by about 708 CSS px (browser chrome included), then 375x667, 390x844 and 412x915, always with a touch pointer.
- On phones the frame line sits 16px in and content one 16px gutter inside it (section 5.3).
- The footer wordmark is set on two lines in bold white on phones (section 6.10).
- The excavator bucket drawing (`assets-src/`, two sheets) is used in the Engine section without adding a section (sections 6.5 and 8).

**Founder changes, third round** (same rule):
- The hero is three films in the founder's order, rocket, race, factory, played in sequence and looped, replacing the photographs (sections 6.1 and 8).
- Every demo button reads `Book a demo` and opens the founder's Calendly (`https://calendly.com/dawar1/30min`) in a new tab (sections 6.0 and 6.10).

**Founder changes, fourth round** (same rule; brief in `INTEGRATIONS_SECTION.md`, written before Architecture and Machine vision were added, so its numbers are shifted here):
- A new section, `07 / INTEGRATIONS`, between Deployment and Platform (section 6.8): the systems the engine works with, drawn as a connection schematic generated from one data array, so adding a name re-flows the drawing and updates the count. An `Integrations` nav link sits between `Deployment` and `Platform`. Labels are now 01 to 09.
- A detail page at `/integrations` (section 6.11), opened from the section's `Read how it works` link, with the same nav, frame and footer. Nav and footer links work from either page.
- The brief's `Request a demo` reads `Book a demo` and opens the Calendly, like every demo button (third round).
- After review: `Read how it works` is a blue primary button; the schematic's text is larger (names 14px, group titles 14px in Plex Mono 600) and so are the detail page's tables; the engine block reads `UTOPIAN AUTONOMY INTELLIGENCE ENGINE`; every blue surface glows under the pointer (founder: "over any blue surface", section 7); and the site has its own cursor, a blue dot on white and a white dot on blue, except in the hero and the footer (section 5.7).

**Founder changes, copy round** (same rule; plain short sentences, sections, layout and length kept):
- Hero: the promise is the headline. The `h1` is `Find any part, drawing or price in seconds.`; the tagline `Intelligence for the industrial world.` moves to a small mono line above it (section 6.1).
- What we do, How it works steps 03 and 04, Architecture layers 02 to 04, Engine panels 04 and 05 (with a `For suppliers` label on 05), the Integrations sub-line and points, and the closing line of the footer are rewritten (sections 6.2 to 6.5, 6.8 and 6.10).
- The United States office is removed from the footer (section 6.10).

**Founder changes, motion round** (same rule):
- Engine: panel 02's grid builds faster; panel 03's annotation is a fast highlighter sweep, not a cursor clicking; panel 04's connector matches three features across the two flanges; panel 07 is a new scroll-driven animation that shrinks the drawing onto a stack and wires it to the parts database and an analytics dashboard (section 6.5).
- Sections 07 (Integrations) and 08 (Platform) draw in very fast, and the Platform diagram's text is a step bolder, like the Integrations schematic (sections 6.8 and 6.9).
- On white, the cursor is the normal arrow and hand in signal blue (section 5.7).

**Founder changes, logo round** (same rule):
- The Integrations schematic shows each system's logo, small and legible, after its name, overriding "no vendor logos anywhere" (sections 6.8 and 8). Formats have none.

**Founder changes, supplier round** (same rule; sections 6.0 and 6.13 to 6.15):
- The home page has two views, chosen by a rectangular segmented toggle at the top-right of the hero: `I'm an OEM` (the default, the page as it was) and `I'm a Supplier / Manufacturer` (`I'm a Supplier` on phones). The choice is in the URL (`?for=supplier`; none for OEM), remembered in localStorage (the URL wins), and swaps everything below the nav with a short fade. The footer is the same in both (section 6.13).
- The Supplier view is its own page of sections: the same hero with three new films and its own nameplate, a What we do statement (with a four-cell strip of where a supplier loses money, since removed), a layered plant architecture diagram with the founder's product renders, the two products side by side, a scroll-driven enquiry-to-payment timeline, the ROI calculator and the Integrations section with supplier groups (section 6.14).
- A `Products` menu leads the nav: Utopian AI (software) and Utopian Edge (hardware), each opening its section in the view on screen; on phones it heads the menu panel (section 6.0).
- An ROI calculator, `07 / ROI CALCULATOR` in the OEM view (before Integrations, so Integrations, Platform and the footer are now 08, 09 and 10) and `05` in the Supplier view, with the agents, inputs, defaults and formulas in one config file, `content/roiConfig.ts`, which the founder edits directly (section 6.15). It is the only content change to the OEM page.
- The plant diagram's blocks are solid `--blue-deep` (Utopian's) and blue section hatching (the customer's), with solid `--blue-signal` chips; the Products titles carry hatched boxes (founder, after review; section 6.14).

**Founder changes, density round** (same rule; sections 6.0, 6.14 and 6.15): "put things in a condensed and dense format".
- The Supplier plant diagram fits one screen, set on a dithered sky (`plant-sky`), with both line camera renders and the Edge box wired into it, and orange glowing cells over the bare sky (sections 6.14 and 7).
- The Supplier timeline's card sits on the founder's grainy blue gradient (`flow-glow`), and its third row reads `With Utopian AI`, or `With Utopian Edge` for the steps the hardware does (section 6.14).
- The Supplier What we do statement is cut to two sentences ("nobody reads that much"); Products and the timeline's closing line are set much tighter (section 6.14).
- The ROI calculator shows every input inline, with no assumptions toggle, and fits about two screens (section 6.15).
- In the Supplier view, the Products menu's Utopian Edge opens the plant diagram (section 6.0).
- After review: the hardware renders stand on the sky with no white plates; the timeline card takes the orange cells too; the ROI slider is a thicker bar and the Supplier revenue range runs to ₹10,000 crore (sections 6.14, 6.15 and 7).

**Founder changes, film round** (same rule; sections 6.0, 6.14 and 8):
- The Supplier Products section becomes a scroll film: the founder's frames (`Video frames landscape.zip`, 241 frames of one camera move through a car plant and then an office) play as the page scrolls, and stop at each of their nine holds, one for each point: Utopian Edge's four on the factory floor, Utopian AI's five in the office. Each point sits in a card as one short paragraph, its name run in, a step larger than body ("no division between headline and subtext"). The two columns remain only where the film cannot run.
- After review, the card goes: the copy is set straight on the film, like the founder's reference (large white text over a night scene): "the heading and body and a small number at end, no sub heading". The product's line is the heading, the point the body, `0N / 09` after it; the kind line, the hairline and the progress bars are gone. A night-blue legibility shade sits under the copy (section 2).
- Second review: the blue is 80% lighter and stays along the foot ("only just above the lower margin"); the copy moves into the bottom-right corner as a narrower, taller column; and the What we do money strip and its footnote are removed (sections 6.14 and 12).
- Third review: the copy is "slightly bigger and denser" and bold, over "a blue gradient in the back to make them legible" (the bold, larger type doing most of the work, so the gradient is lighter than the first one); the text measures 4.5:1 or better again, but for the heading and number at 1280x720 at 4.4 (sections 6.14 and 12).
- Phone frames: the founder supplied a portrait cut of the film (`video frames phone.zip`, 241 frames at 1080x1920), "not exactly ditto" the landscape one, to be fitted to it. Wherever the screen is in portrait (phones, tablets held upright) the film draws the portrait cut, so a phone shows the whole scene, sharp, rather than a third of each landscape frame enlarged; its nine holds are chosen from its own frames and its moves and cuts are fitted to the landscape cut's pacing, so every point changes at the same scroll on every screen (sections 6.14 and 8).

**Founder changes, Engine round** (same rule; sections 2, 6.5, 7 and 8): "use the second image as backdrop in the left portion like u used in the architecture diagram in the supplier side and add some hatched designs in the OEM page as well in this section".
- The Engine's pinned stage sets its drawing frame on a halftone sky (`engine-sky`), made again from the founder's cloud picture, filling the visual pane from the frame line to the divider and from the nav line to the bottom frame line, with orange glowing cells over the bare sky (sections 6.5 and 7).
- Blue section hatching in the Engine section: the panel 05 cost build-up strip, and a hatched box beside each panel's tag and title (section 6.5).

**Founder changes, currency round** (same rule; sections 6.15 and 12): "make a currency toggle in blue as well in ROI and keep INR , USD , JPY as options".
- The ROI calculator has a currency toggle, `₹ INR`, `$ USD` and `¥ JPY`, beside its heading (under the sub-line below 1024px), in both views. Every money figure, field, chip and total is shown and typed in the chosen currency; the calculator still works in rupees, so its formulas, overlap rules and INR totals are unchanged. The rates are in `content/roiConfig.ts` and stated under the toggle.

**Founder changes, Architecture round** (same rule; sections 2, 6.3 and 11a): "bring this -Four layers between a raw file and a better margin. in headline wit some blue hatched asthetic format and make the scroll animation bigger since space is freed in the left now and make the animation even more sexy , beautiful and satisfying".
- The heading is a headline across the top of the sheet with a blue hatched band; the drawing takes the columns the heading freed (720 by 439px at 1468x708, from 480 by 399).
- The scroll animation is weightier: the planes are slabs whose cut faces fill with blue hatching when active, they part on a spring that never overshoots, outer planes first, and each layer draws in and then sends blue dashes along its lines (section 6.3).

**Founder changes, mobile fix round** (same rule; sections 6.5, 6.6 and 6.14): "the mobile view has to be fixed for the new OEM engine part changes and for the supplier view -"Every step, every document, handle" section and from the OEM section remove the part given in the image completely".
- Machine vision's four capability cells (Detect, Measure, Verify, Trace) are removed, with their copy (section 6.6).
- On phones each Engine panel's visual floats on its own full-bleed plate of the halftone sky, as the pinned stage does on desktop (section 6.5).
- On phones the Supplier timeline is a pinned stage too: a rail of all eleven steps over the grainy blue card, the step changing with the scroll (section 6.14).

**Founder changes, vision round** (same rule; sections 6.6, 7, 8 and 12): "Use this image for the Machine Vision section in the OEM side, and do the analysis animation on it and make that asthetic too"; then, of the brand mark on the part, "try to asthetically hide the logo".
- The Machine vision inspection view shows the founder's photograph of a machined hub (`vision-hub`) with the analysis drawn over it, replacing the line drawing of `drawing-03`'s part. The photograph has no drawing, so checks are named with their state and carry no values. The hub's printed brand mark is retouched out in the image build.

**Founder changes, layers round** (same rule; sections 6.3, 6.6, 6.8, 7 and 11a): the Architecture intro ("Each layer is built on the one beneath it...") is removed from every layout, and the layer text and its rows take the space it freed, starting level with the drawing; the Machine vision analysis runs slightly faster (about 1.0s). In the Supplier view the Integrations engine block's glowing cells are orange (sections 6.8 and 7).
- The hero carries a small `Backed by` tag with the Entrepreneurs First wordmark in its bottom-right corner, in both views, the wordmark recoloured from its purple to the site's blue and white (sections 6.1, 8 and 12).

### The three things a visitor must leave with

1. **What we do.** Stated in one sentence, then shown step by step.
2. **How it helps them.** Concrete outcomes in their own work, not features.
3. **That we are serious.** The site must feel like an established industrial company: calm, exact, engineered. This comes from design and behaviour, not from claims.

Every design or copy decision should be tested against these three.

### Positioning rule

Broad company, sharp offer. The company frame is wide ("intelligence for the industrial world"). The offer is specific (the Drawing Intelligence Engine and what it does for four named functions, plus machine vision for quality assurance, the second wedge). Never let the page read as a single-feature tool, and never let it drift into vague platform language.

---

## 2. Hard rules

These apply to every file in the project.

**Claims**
- No invented customers, logos, testimonials, statistics, founding years, headcount, certifications or awards. If a claim is not in this file, it does not go on the site.
- Items marked `[CONFIRM]` are shown as written but listed in section 12 for the founder to verify before launch.
- No sentences reused from any other company's website. All copy in this file is original and is the only copy to use.

**Copy**
- All visible text lives in `content/site.ts`. Components never hard-code copy.
- British spelling. No em-dashes. No emoji. No exclamation marks.
- No placeholder text such as lorem ipsum. If copy is missing, stop and ask.

**Design**
- Border radius is 0 everywhere. The only corner treatment is the chamfer (section 5.4).
- No drop shadows, no glass or blur panels, no decorative gradients. The permitted gradients are the hero legibility overlay and, at the founder's request, the footer's legibility overlay over its full-bleed photograph (section 6.10), and the Supplier Products film's legibility gradient behind its copy (section 6.14). Nothing else. (The Supplier view's two backdrops, the dithered sky and the grainy blue, and the Engine stage's halftone sky are images the founder chose, not CSS gradients; sections 6.5 and 6.14.)
- Section hatching (founder, supplier round): 1px lines at 45 degrees, as on a drawing's cut faces, in blue (`hatch` and `hatch-reverse` utilities in `app/globals.css`). Used on the Supplier view's plant diagram and Products title boxes (section 6.14), in the Engine section on the panel 05 cost strip and the panel title boxes (section 6.5), and in the Architecture section on the headline band and the active plane's cut faces (section 6.3), only. It is a line pattern, not a gradient.
- All lines are 1px hairlines. (Exception, founder: the ROI calculator's revenue slider is a 6px bar with a 16 by 32px thumb, because the 1px track was "way too thin" to use; section 6.15.)
- No UI component libraries, no icon packs. Icons are simple inline SVG drawn on the same grid.
- No stock "AI" imagery: no sparkles, glowing brains, robot hands or particle meshes.

**Engineering**
- Animations use `transform` and `opacity` only, unless this file says otherwise. (Exception: the glowing cells on blue surfaces animate `fill-opacity`, section 7.)
- Everything respects `prefers-reduced-motion`.
- Pointer effects are disabled on coarse pointers (touch).

---

## 3. Tech stack

- Next.js (App Router) with TypeScript, static export (`output: 'export'`) so it can be hosted anywhere at no cost
- Tailwind CSS v4, with all design tokens defined as CSS variables in `app/globals.css` and mapped with `@theme` in the same file (v4 has no separate config file). Default Tailwind colours, radii and shadows are removed so only tokens can be used. Type roles are utilities: `t-hero`, `t-statement`, `t-heading`, `t-title`, `t-body`, `t-small`, `t-label`, `t-numeral`, `t-micro`, plus `measure`, `sheet-x`, `sheet-grid`, `section-y`, `chamfer`. The `js:` variant applies only when JavaScript runs (`html[data-js]`, set before first paint): pinned stages are `hidden js:md:block`, their stacked fallbacks `js:md:hidden`.
- Motion (the `motion` package, formerly Framer Motion) for scroll-linked and layout animation
- Fonts loaded with `next/font`
- No CMS, no backend, no analytics in version 1

Use the latest stable versions at install time and check the current documentation for static export and font loading rather than relying on memory.

### Project structure

```
app/
  layout.tsx
  page.tsx
  globals.css
  icon1.png, icon2.png, apple-icon.png   favicon, generated from assets-src/Logo.png
  integrations/
    page.tsx             the /integrations detail page (section 6.11)
components/
  Frame.tsx              fixed sheet border and zone ticks
  Nav.tsx
  SectionLabel.tsx       "01 / What we do" mono label, sheet number on the right
  SheetSection.tsx       section shell: rule, construction lines, plus marks, label
  Chamfer.tsx            wrapper that applies the chamfer clip (+ ChamferStroke outline)
  Button.tsx             primary and on-dark buttons with the 12px arrow
  Picture.tsx            <picture> for files made by scripts/build-images.mjs
  Reveal.tsx             default reveal, staggered groups, hairline draw
  Providers.tsx          MotionConfig (reducedMotion="user")
  CursorGrid.tsx         pointer grid effect, used by Hero and Footer only
  layers/
    LayersSection.tsx    02 Architecture: the sheet track (label, headline, stage, stacked layout)
    HatchedHeadline.tsx  the headline and its hatched band, placed on the last line by measuring
    LayersDrawing.tsx    the exploded drawing: slab planes, alignment lines, each layer's draw-in
    useSeparation.ts     the planes' separation, scroll through a spring, shared by both stages
    drawing.module.css   the plane layers, alignment lines and travelling dashes
    LayersStage.tsx      pinned sheet: drawing, readout, text, rail, measured fallbacks
    FlowStage.tsx        unpinned scroll story: sticky drawing pane, counter, reading line
    LayersSheet.module.css  the sheet's arrangements
    stage.ts             LAYERS_STAGE_VH and the section's media queries
  vision/
    VisionSection.tsx    05 Machine vision: text and specs beside the inspection view
    InspectionView.tsx   chamfered line-camera view: the hub photograph, the analysis overlay and the scan animation (SVG)
    geometry.ts          the photograph's features in normalised coordinates, its traced silhouette, the wide and compact layouts
    vision.module.css    the layouts' switch, the photograph's placement and the glow mask
  hero/
    Hero.tsx
    HeroFilm.tsx         the three films in sequence, over the first clip's poster
    Nameplate.tsx
  WhatWeDo.tsx
  HowItWorks.tsx
  engine/
    EngineSection.tsx    pinned scroll controller
    EngineVisual.tsx     left pane, swaps visuals per panel
    AnnotationOverlay.tsx  animated cursor and highlights
    EngineText.tsx       right pane
    PairMatch.tsx        panel 04's feature-matching connector
    ArchiveVisual.tsx    panel 07's scroll-driven stack, database and analytics animation
    EngineSky.tsx        the pinned stage's halftone sky, with its orange glowing cells
    sky.module.css       the sky's zone and the frame's place in it
    CostStrip.tsx        panel 05's hatched cost build-up strip
    archive/geometry.ts  its pose and placements
    stageProgress.ts     the pinned stage's scroll progress, shared with panel visuals
  Deployment.tsx
  integrations/
    IntegrationsSection.tsx  08 Integrations (06 in the Supplier view): text and the schematic
    IntegrationSchematic.tsx the connection schematic, generated from site.integrations.groups (SVG)
    schematic/           its layout (pure functions of the data) and the two orientations
    page/                the /integrations page's body: index, sections, tables
  glow/
    glowCore.ts          glowing cells on blue surfaces: grid, sampling, pool, fades (section 7)
    GlowCells.tsx        SvgGlowCells (inside a drawing) and GlowLayer (over an HTML surface)
  view/                  the OEM / Supplier view (section 6.13)
    ViewProvider.tsx     the view state: URL, localStorage, history, the fade
    ViewPanel.tsx        one view's sections; only the view on screen is hydrated
    ViewToggle.tsx       the segmented toggle in the hero
  supplier/              the Supplier view's own sections (section 6.14)
    SupplierWhatWeDo.tsx 01 the statement
    PlantArchitecture.tsx, plant/  02 the layered plant diagram, item chips with tooltips
    Products.tsx         03 the Products film, or Utopian Edge and Utopian AI side by side where it cannot run
    film/                the Products film: ProductFilm.tsx (canvas, copy, loader), timeline.ts (its pacing), film.module.css
    SupplierFlow.tsx, flow/  04 the enquiry-to-payment timeline (pinned stage, phone stage and stacked list; timeline.ts and CardSteps.tsx shared by the two stages)
  roi/                   the ROI calculator, both views (section 6.15)
    CurrencyToggle.tsx   the INR / USD / JPY toggle
    currency.ts          the shared currency choice (localStorage `ua-currency`)
  Platform.tsx           section 09 shell
  PlatformDiagram.tsx    horizontal infographic (SVG)
  Footer.tsx
content/
  site.ts                all copy, image keys, panel data, annotation regions
  images.generated.json  written by scripts/build-images.mjs, read by lib/images.ts
  roiConfig.ts           the ROI calculator's agents, inputs, defaults and formulas, both views (the founder edits it)
lib/
  view.ts                the view attribute, URL param, storage key and the head script fragment
  roi.ts                 the ROI engine: scaling, overrides, overlap, totals, lakh and crore, the currencies (tests: lib/roi.test.ts, npm test)
  film.ts                the Products film's scroll timeline: holds, moves, cuts, frame and focus at a scroll position (tests: lib/film.test.ts)
  useMediaQuery.ts
  usePointerFine.ts
  useReducedMotion.ts
  useEntrance.ts         when the Integrations and Platform diagrams start their entrance
  images.ts              srcset helper over the generated manifest
scripts/
  build-images.mjs       sharp pipeline: assets-src/ to public/ (runs before next build)
  build-videos.mjs       hero films: assets-src/video/ to public/video/ and public/media/supplier/, plus posters (run by hand, outputs committed)
  build-film.mjs         Products film frames, both cuts: assets-src/video/products/ and products-portrait/ to public/media/products/ (portrait/ for the portrait cut) and content/film.generated.json (run by hand, outputs committed)
  transcode-mf.ps1       H.264 encode with the encoder built into Windows (used by build-videos)
  shot.mjs               screenshot helper (playwright-core with installed Edge or Chrome)
assets-src/              founder-supplied originals, never served directly
public/                  generated: hero/ (film posters), drawings/ (incl. blueprint), footer/, og/, deployment/, images/ (product renders), backdrops/, vision/ (the inspection photograph), backers/ (the hero's backer wordmark); video/ and media/ are built by hand and committed
```

---

## 4. Page map

| # | Section id | Background | Purpose |
|---|---|---|---|
| 0 | nav | transparent over hero, white after | Navigation |
| 1 | `hero` | photographs | Name, tagline, atmosphere |
| 2 | `what-we-do` | white | One sentence (label 01) |
| 3 | `architecture` | white | Pinned exploded view of the four layers (label 02) |
| 4 | `how-it-works` | white | Five steps (label 03) |
| 5 | `engine` | deep blue | Pinned scroll story of the Drawing Intelligence Engine (label 04) |
| 6 | `vision` | white | Machine vision for quality assurance (label 05) |
| 7 | `deployment` | white | Three squares: on-premise, inference cloud, WhatsApp (label 06) |
| 7a | `roi` | white | ROI calculator, the OEM agent set (label 07; supplier round, section 6.15) |
| 8 | `integrations` | white | The systems the engine works with, as a schematic generated from one data array (label 08) |
| 9 | `platform` | white | Horizontal infographic summarising the product (label 09) |
| 10 | `contact` (footer) | night blue | Closing statement, contact, wordmark (label 10; 07 in the Supplier view) |

A second page, `/integrations` (`app/integrations/page.tsx`), is the detail behind label 08: the same nav, frame and footer, with the schematic at full width and six short sections (section 6.11).

The cursor grid effect exists in the hero and the footer only. The other pointer effect is the glowing cells on every blue surface (section 7).

---

## 5. Design system

The idea behind the whole site: **the page is an engineering drawing sheet.** It has a border, zone marks, a title block, hairline construction lines and exact alignment. Nothing is decorative; every line sits on the grid.

### 5.1 Colour

```css
:root {
  --white:        #FFFFFF;
  --ink:          #0A0E14;   /* primary text on white */
  --ink-muted:    #4A5360;   /* secondary text on white */
  --line:         rgba(10, 14, 20, 0.10);   /* hairlines on white */
  --line-strong:  rgba(10, 14, 20, 0.22);

  --blue-deep:    #0B2A6F;   /* engine section background */
  --blue-night:   #07193F;   /* footer, hero nameplate */
  --blue-signal:  #1747E0;   /* deployment squares, buttons, accents */

  --on-dark:        #FFFFFF;
  --on-dark-muted:  rgba(255, 255, 255, 0.68);
  --line-on-dark:   rgba(255, 255, 255, 0.14);

  /* annotation highlights, used only in the engine section */
  --hl-amber: #FFB224;
  --hl-cyan:  #35D0F5;
  --hl-rose:  #FF5C8A;
  --hl-lime:  #B6F23A;

  /* the glowing cells on the Supplier plant diagram's sky, timeline card and integration engine block and the Engine stage's sky only (founder, density and Engine rounds; section 7) */
  --hover-orange: #FF5A1F;
}
```

White is the default background. Blue appears only where stated. The highlight colours never appear outside the annotation overlay. `--hover-orange` appears only in the glowing cells over the Supplier plant diagram's sky, the Supplier timeline's card, the Supplier integration engine block and the Engine stage's sky.

### 5.2 Typography

- Sans: **Archivo** (variable). Headings weight 500, body weight 400.
- Mono: **IBM Plex Mono**, weight 400 and 500, and 600 for the integration group titles (founder: "a bit bolder"). Used for section labels, step numbers, coordinates, diagram labels.

| Role | Size | Line height | Tracking | Font |
|---|---|---|---|---|
| Hero headline | `clamp(2rem, 3.6vw, 3.5rem)` (phones: `min(2rem, column / 9.2)`) | 1.05 | -0.02em | Archivo 500, sentence case |
| Statement (section 2) | `clamp(1.75rem, 3.6vw, 3.25rem)` | 1.15 | -0.02em | Archivo 500 |
| Heading | `clamp(1.625rem, 2.75vw, 2.5rem)` | 1.2 | -0.015em | Archivo 500 |
| Body | `1.0625rem` | 1.6 | 0 | Archivo 400 |
| Small | `0.9375rem` | 1.55 | 0 | Archivo 400 |
| Label | `0.75rem` | 1.2 | 0.08em, uppercase | Plex Mono 500 |
| Numeral | `0.875rem` | 1 | 0.04em | Plex Mono 500 |

Body text column never exceeds 60 characters per line.

### 5.3 Grid and lines

- 12 columns on desktop (1024px and up), 8 on tablet, 4 on mobile. Gutter `--gutter`: 24px from 768px, 16px on phones.
- Page margin `--margin`: 48px at 1280px and up, 32px from 768px, 16px below. On a 360px phone the content box is therefore 296px wide, 32px in from each edge.
- Vertical rhythm: section padding at the bottom 160px desktop, 112px tablet, 80px mobile (`--section-pad`). At the top, from the section rule to the first line of content, 112px desktop, 88px tablet, 72px mobile (`--section-pad-top`), so every heading sits the same, slightly shorter, distance below its label. The `section-y` utility applies both.

**Sheet border (`Frame.tsx`).** A fixed frame inset by `--margin` on the left, right and bottom, and by the nav height (72px) at the top so the nav sits on its top line, 1px, always visible above content with `pointer-events: none`. It must read correctly on white, on blue and on photographs: implement with white lines and `mix-blend-mode: difference` at low opacity, check all three backgrounds, and fall back to a section-aware colour switch if the blend looks wrong. On mobile keep only the left and right lines.

**Zone ticks.** Like a drawing sheet: short 6px ticks along the frame at each quarter of the width and height, with mono labels (A to D down the side, 1 to 4 along the top) at 0.625rem, centred in each zone and set in the margin outside the border so they never sit over content: 1 to 4 below the bottom line (the nav occupies the band above the top line), A to D beside the left line. Very quiet. Desktop only.

**Content box.** Content sits one gutter inside the frame: `--content-x = --margin + --gutter` (utility `sheet-x`). Construction lines are at the quarter positions of that content box.

**Construction lines.** Inside white sections, faint vertical hairlines (`--line`) at the quarter positions of the content width, running the full height of the section. From 768px up only; on phones they would cut through every paragraph (the plus marks stay). Where a line would cross a block of body text, that block carries a white background so the line stops at its edge and resumes below. Each section is separated from the next by a full-width horizontal hairline. Where a section rule meets a quarter line, draw a small plus mark (9px, 1px strokes).

**Section label.** Every section after the hero opens with a mono label in the top-left of the content area, for example `01 / WHAT WE DO`, sitting on the section rule. From tablet up, the sheet number (`SHEET 01 / 10`; `SHEET 01 / 07` in the Supplier view, from `of` on the label) is set at the right end of the same line, like a title block.

### 5.4 The chamfer

One corner cut at 45 degrees. It is the brand's signature shape and the only non-rectangular form on the site.

```css
--chamfer-s: 12px;   /* buttons, small tags */
--chamfer-m: 20px;   /* squares, image frames */
--chamfer-l: 32px;   /* hero nameplate */

.chamfer {
  clip-path: polygon(
    0 0,
    calc(100% - var(--c)) 0,
    100% var(--c),
    100% 100%,
    0 100%
  );
}
```

Always the top-right corner. Used on: hero nameplate, buttons, deployment squares, image frames in the engine section, the machine vision inspection view, nodes in the platform diagram, and in the Supplier view the Utopian blocks of the plant diagram, the timeline's card (section 6.14). Used nowhere else.

### 5.5 Motion tokens

```css
--ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
--t-fast: 180ms;
--t-base: 400ms;
--t-slow: 1200ms;
```

Default reveal for content entering the viewport: opacity 0 to 1 and 12px upward travel, `--t-base`, `--ease-out`, staggered 60ms between siblings, once only. Hairlines reveal by scaling from 0 to 1 along their length. Nothing bounces, nothing overshoots.

### 5.6 Buttons

Rectangular, chamfered (`--chamfer-s`), Plex Mono label, 44px minimum height.
- Primary: `--blue-signal` background, white text. Hover: background `--blue-night`.
- On dark: white background, `--blue-night` text. Hover: `--blue-signal` background, white text.
- A 12px arrow drawn in SVG follows the label and moves 4px right on hover.
- Focus: the chamfer's clip-path would cut away an outline drawn outside the box, so the 2px focus ring is drawn 4px inside it: white on the primary button, `--blue-signal` on the on-dark button.

---

### 5.7 Cursor

Founder, fourth round: the cursor is part of the drawing. Native CSS cursors (inline SVG in `app/globals.css`, the "Cursor" block), so they move with the hardware pointer and cost nothing; no script follows the pointer. Only with `(hover: hover) and (pointer: fine)`; touch is untouched.

| Cursor | Where | Light tone (white surfaces) | Dark tone (blue surfaces) |
|---|---|---|---|
| Default | everywhere by default | the normal arrow in `--blue-signal`, 1.5px white halo (20x26, hotspot at the tip; founder, copy round 2: "the cursor normal, just blue") | 8px white dot, `--blue-night` halo (16x16, centre) |
| Link | links, buttons, `[role=button]`, `summary`, `label[for]` | the normal pointing hand in `--blue-signal`, white halo (26x28, hotspot at the fingertip) | 22px white ring, 1.5px stroke, 4px centre dot, `--blue-night` halo (28x28, centre) |
| I-beam | running text: `p`, headings, `td`, `th`, `dd`, `dt`, `address`, captions, text-only `li` | 18px, 2px stem, 1px serifs, 1px halo (16x24, mid-stem) | white, `--blue-night` halo |

- Tone follows the surface under the pointer: `data-tone` on sections (and the nav) and `data-surface="dark"` or `"light"` on surfaces that differ from their section: the primary button, the deployment tiles, the Machine vision inspection view, the Platform and integration engine blocks, the Supplier timeline's card, the Products film and the Engine stage's sky (dark), and the Engine section's white drawing sheets (light; its blueprint layer dark). Every scope sets its own `cursor` from `--cur-dot`, `--cur-ring` and `--cur-text`, because the property inherits as a computed value.
- SVG drawings and images keep the dot (no I-beam on drawing text). Disabled controls return to the dot.
- The hero, the footer, and the nav while it sits over the hero keep the system cursors (their cursor grid is the pointer effect there).
- The block is unlayered, so it outranks Tailwind `cursor-*` utilities. Focus styles still key off `data-tone` only.

## 6. Section specifications and copy

### 6.0 Navigation

- Left: wordmark `UTOPIAN AUTONOMY` in Archivo 500, uppercase, tracking 0.04em.
- Right: links `What we do`, `How it works`, `Engine`, `Vision`, `Deployment`, `Integrations`, `Platform`, then a primary button `Book a demo`, which opens the founder's Calendly (`BOOKING_URL` in `content/site.ts`, `https://calendly.com/dawar1/30min`) in a new tab. `Button` adds `target="_blank"` and `rel="noopener noreferrer"` to any link off the site.
- Products (founder, supplier round): a `Products` disclosure leads the links: a small sheet hung from the nav's bottom hairline (white, 1px `--line-strong` outline, no shadow), one hairline row per product with its kind in mono, its name and its line: `Utopian AI` (software) `Reads your drawings and documents, runs your paperwork.` and `Utopian Edge` (hardware) `Connects to your machines and cameras, keeps your plant moving.` Each opens its section in the view on screen: in the OEM view the Engine (`#engine`) and Machine vision (`#vision`), in the Supplier view `#supplier-ai` (a marker at the Products film's first Utopian AI point, so the film lands on it; the top of Products where the columns stand) and the plant diagram, `#supplier-architecture` (founder, density round: the hardware opens the architecture). Click or Enter opens it, and so does hover with a mouse (the click that follows a hover keeps it open); Escape, a click outside, focus leaving or following a link closes it. In the menu panel the two products head the list, each a row with its name, its kind in mono and its line.
- Each view has its own links (`nav.links`, `nav.supplierLinks`), both rendered and shown by `data-only` (section 6.13), so the nav is right before it hydrates. Supplier links: What we do, Architecture, How it works, ROI, Integrations. With Products added, the OEM links sit 24px apart from 1280 to 1439px (32px from 1440), which leaves the wordmark 95px clear at 1280.
- The wordmark on the home page is `#main`, the top of both views, so it never switches the view.
- Height 72px. Sits on the top line of the sheet border.
- Over the hero: transparent, white text, only while the page is within 16px of the top. From the first scroll: white background, ink text, bottom hairline. Transition `--t-fast`. (The overlay's dark top band moves with the hero, so waiting for the hero to leave would put white links over unshaded photograph and hero content behind the wordmark; worst-case link contrast at 16px is 5.1:1.) A passive scroll listener reads only `scrollY`, at most once a frame.
- Cross-page links (fourth round): the nav and the footer also serve `/integrations`. On the home page section links stay `#id`, an in-page jump with no reload; on any other page they are `/#id`, landing with the section on the nav line (`SectionLink` and `useSectionHref` in `Nav.tsx`). The wordmark is `#hero` on the home page and `/` elsewhere (`nav.homePageLabel`). On `/integrations` the nav is solid from the server HTML (there is no hero), and the Integrations link points at the page itself with `aria-current="page"`: ink, its width drawn in ink on the nav's bottom hairline (signal blue in the menu panel, white in the footer).
- Below 1280px: wordmark and a square menu button that opens a full-screen white panel, drawn as one more sheet: the nav's own top bar with the close button exactly where the menu button was; the sheet border's side lines (the same `Frame`); a mono `Menu` label on the rule (also the dialog's accessible name, `nav.menuTitle`); one hairline row per link between the border lines, at least 64px tall, text on the content edge, numbered with the sheet number of the section it opens (read from that section's label), with a muted 12px arrow; `Book a demo` (Calendly, new tab) at the bottom for thumb reach. It fades in over `--t-fast`. Focus starts on the close button and is trapped; Escape or close returns it to the menu button; following a link leaves focus with its target. Body scroll is locked; the panel scrolls itself on very short screens and closes itself from 1280px, where the links appear. The header takes the light tone while it is open so focus rings stay visible.

### 6.1 Hero

**Layout**
- Full viewport: `height: 100svh`, minimum 600px. Full-bleed films, `object-fit: cover` (founder, third round; photographs before).
- The sheet border and zone ticks sit over the photographs.
- Bottom-left, aligned to the page margin and 48px above the bottom frame line: the **nameplate**.

**Nameplate**
- A `--blue-night` plate, chamfered top-right (`--chamfer-l`), padding 28px 40px 28px 32px.
- Line 1: the tagline as a small mono line (Label style, `--on-dark-muted`, balanced on phones).
- Line 2: the headline, the page's only `h1` (Hero headline style, white), held to 10.4em so it breaks after "drawing" on two lines and the plate ends with the text; three balanced lines on a 360px phone (founder, copy round: "make the promise the headline").
- A 1px white rule at 30% opacity between the two lines, 40px wide.
- On load: fades in over 250ms with 8px upward travel, starting 120ms after first paint. This is deliberately quick.

**Backer tag** (founder, layers round: "put this in corner in small, backed by" the Entrepreneurs First logo, cropped and recoloured "blue white" instead of its purple)
- A small two-tone tag: `Backed by` in `t-micro` (`--on-dark-muted`) on `--blue-night`, then the Entrepreneurs First wordmark in white on a `--blue-signal` band (the logo's own band, recoloured), 36px tall from 768px (32px on phones), the wordmark 10px tall (9px). Flat fills; no chamfer, no outline. Copy in `site.backer` (`label`, and `name` as the wordmark's alt text), the same in both views.
- It shares the nameplate's wrapper (`Nameplate.tsx`), a flex row that wraps in reverse: from 768px, where both fit, the tag sits in the hero's bottom-right corner on the content edge, its foot on the plate's foot line; where they do not (phones, where the plate runs frame line to frame line, the OEM plate at 768 to about 800px, and the Supplier plate below 1024px), it wraps onto a line 12px above the plate, at the right (on phones, on the frame line).
- Enters with the plate, 100ms after it (the same 250ms fade and 8px rise). Contrast: the label 8.1:1, the wordmark white on signal blue 6.97:1.

**Copy**
- Headline (`hero.headline`): `Find any part, drawing or price in seconds.`
- Tagline (`hero.tagline`, the line above it): `Intelligence for the industrial world.` The company name is the nav's wordmark; the plate no longer repeats it.
- Alternates to keep in `content/site.ts` as comments: `Engineering intelligence for manufacturers.` / `The intelligence layer for manufacturing.`

**Films (`HeroFilm.tsx`)** (founder, third round: replaces the photograph slideshow)
- Three clips in the founder's order, played in sequence and looped: `hero-01` a rocket engine static fire (4s; founder, cut from 7.4s), `hero-02` race cars at night (6.8s), `hero-03` an industrial plant at golden hour (5s; founder, cut from 16s). Paths, focal points and the first clip's description are in `content/site.ts` under `hero.videos`.
- Each clip dissolves into the next: the incoming clip starts `HERO_FADE_MS = 1500` before the outgoing one ends, fades in over it (opacity, `cubic-bezier(0.45, 0, 0.55, 1)`) and settles from scale 1.03 to 1; the outgoing clip keeps playing, fully opaque, beneath, so the dissolve never dips. The incoming clip is started with `play()`, not left to `preload`: phone browsers cap preload at metadata (on cellular and on low-end devices), so a clip that is only preloaded never buffers, and on phones the first film used to stop for good. It fades in once it is actually playing; on a slow network the outgoing clip holds its last frame until then. Only transform and opacity animate, on at most two clips.
- Underneath sits the first clip's exact first frame as a server-rendered `<Picture>` with high priority: the LCP element, shown until the first clip is actually playing (the video then covers it exactly), and the only thing shown with reduced motion, with the browser's data saver on, or without JavaScript.
- Bandwidth: every video is `preload="none"`. The first loads on hydration; each following clip only once the one before it is playing. Muted, inline, no audio track, so autoplay is allowed everywhere; if a browser refuses, the poster stays. The films pause while the hero is off screen or the tab is hidden.
- Videos are decorative (`aria-hidden`, out of the tab order, no picture-in-picture); the poster carries the first clip's short description.
- Phones (founder: the films needed adjusting there): a 16:9 film filling a portrait screen keeps only about 29% of its width, magnified. Below 768px the films (and the poster) run from the nav line to the middle of the nameplate (`top: --nav-h`, `bottom: 96px`), whose solid plate covers the rest; at 360x708 that shows about 37% of each scene and enlarges it a quarter less (at the founder's 2x screen, not at all). From 768px they fill the hero.
- Legibility overlay above the films: `linear-gradient(to top, rgba(7,25,63,0.62) 0%, rgba(7,25,63,0.18) 45%, rgba(7,25,63,0.10) 100%)`, extended with a darker band at the top so the nav's white links keep 4.5:1 over every frame, including the factory clip's bright sky. It remains the one permitted gradient in the hero.

**Cursor grid** See section 7.

### 6.2 What we do

- White. Label: `01 / WHAT WE DO`.
- One statement in the Statement style, spanning columns 1 to 10, with generous space above and below. Nothing else in the section.

**Copy**

> Utopian Autonomy reads your engineering drawings and manufacturing records, finds any part in seconds, ends the retyping, and turns them into better buying decisions, faster quotations and a lower cost of production.

- Reveal: the statement appears line by line (each line masks up 100% of its height), 80ms stagger.

### 6.3 Architecture (pinned exploded layer stack)

Added by the founder. Shows how the system is built, as an exploded axonometric drawing whose layers separate as the visitor scrolls. References: `assets-src/Data vizualisation_animating on scroll inspiration.jpg` (stacked planes, dashed outlines, vertical dashed leaders tying points between planes, labels at the right on leader lines ending in small filled squares) and `..._2.jpg` (dense columns of dots and bars, many rows bundling into a few outcome terminals).

**Structure**
- White, construction lines on. Label: `02 / ARCHITECTURE`.
- Founder, second round: the section is one composed drawing sheet. With JavaScript, at 1024px and up (when at least 35rem tall) and at 768px and up in portrait, the whole sheet pins inside the frame: label, headline, exploded drawing, readout, the active layer's text and the rail, from the nav line to the bottom frame line, through `LAYERS_STAGE_VH` of scroll per layer (a named constant in `components/layers/stage.ts`). Every element has a fixed area, so changing layers moves nothing: the text is top-aligned and all four layer texts share one grid cell.
- Founder, Architecture round: the heading is the sheet's headline, under the label row across the full content width (one line at 1468x708), followed on its last line by a blue hatched band (`HatchedHeadline.tsx`: 1px `--blue-signal` outline, `hatch-reverse` at a 6px gap) running to the content edge on the cap band of that line, placed by measuring the last line and left out where less than 1.25em remains. A white cover slides off it once, over 900ms (`--ease-out`), as the headline comes 60% into view; at once with reduced motion. On phones the band is a 10px strip under the headline, reserved in CSS so nothing shifts; without JavaScript, desktop shows no band (it is placed by measuring) and phones keep the strip. There is no intro paragraph (founder, layers round: removed so the layer text has the room).
- Pinned, the drawing spans columns 1 to 7 from below the headline to the frame, centred in its area and sized from it (container units); the active layer's text sits on columns 8 to 12, its top level with the drawing's area, with the readout under it where it fits. Portrait tablets stack the headline, drawing and text. Layer titles in the pinned pane use `t-title`.
- A rail of layer numbers `01` to `04`, like the engine's, sits in the right margin outside the frame and stays clickable.
- Four planes, bottom to top: **Data** (the flange assembly drawing, `drawing-01`, mapped onto the plane), **Read and connect** (founder, copy round; first called Semantic understanding: marks and a dot matrix of extracted values sitting directly above the features they came from, tied down by vertical dashed leaders), **Agents** (four agent nodes, `PRC`, `EST`, `ENG`, `PRD`, with links between them and to the marks below), **Value** (many fine lines bundling into four outcome terminals).
- Each plane is a slab, a parallelogram 6 units thick, outlined in ink hairlines, dashed when inactive. Labels sit at the right on a horizontal leader ending in a 5px filled square. Founder, Architecture round: the active plane lifts 6 units, its slab's cut faces fill with blue section hatching swept on from the left, its outline and leader trace in `--blue-signal`, its label square pops and a pale blue tint fades in; planes below it stay drawn at 0.36. Each plane is its own transform layer; dashed alignment lines run between the planes as HTML lines that scale vertically.
- Scroll behaviour: at the start the planes sit close together; scroll progress separates them vertically (`transform` only) and selects the active layer. The separation follows the scroll through a spring that never overshoots (`useSeparation.ts`: stiffness 150, damping 31, mass 0.8); the outer planes open first and the inner two follow, each eased (cubic in-out), and the plane labels' detail fades in as they part. Text changes like the engine panels: out up 12px, in rising 12px, `--t-base`.
- Draw-in, when a layer becomes active, once per entry (stroke-dashoffset, transform and opacity): Data, a scan line sweeps the sheet; Read and connect, the marks draw, then anchor dots, leaders dropping to their features and their feet, then a wave through the dot matrix; Agents, the nodes pop, then a bus draws out from its middle, then the stubs to each node; Value, the combs, then the flow lines into the terminals. Then blue dashes travel once down the agents' leaders and along the value flows. Reduced motion shows each layer's finished state, with no scan or dashes. Measured at 1468x708 (DPR 1.25, dev server), scrolling through the stage: median frame 16.7ms, p95 17.0 to 17.2ms (about 50ms before); a few long frames remain as a layer starts drawing in.
- A dense mono readout beside the drawing lists what the semantic layer read from the sheet (values taken from the drawing itself, in `content/site.ts`), in the style of the second reference.
- Colour: ink on white; `--blue-signal` marks the active layer only. Highlight colours are not used here.
- Wherever the sheet does not pin (phones, landscape tablets under 1024px, screens under 35rem tall) and JavaScript runs, the section is a scroll story (`FlowStage.tsx`, founder's mobile round): the label and heading scroll normally, then a drawing pane sticks under the nav (white ground, hairline below, at most 48svh so the browser's URL bar never moves it) and the four layer texts scroll up beneath it. From 768px, and on phones held landscape, the pane sits on the left half at full height and the texts scroll on the right.
  - The planes separate, scrubbed, over the first 72px + 30vh after the pane sticks; the scroll hint at the drawing's bottom-right fades as they part.
  - Each text activates its layer as it passes the reading line (35% down the area under the pane, or halfway down when the pane is beside the text): the plane turns solid `--blue-signal` and its contents draw in; planes below stay drawn but quieter.
  - A mono `LAYER 0N / 04` counter with the layer's name (all four names share one cell and crossfade, so nothing shifts) replaces the rail.
  - The readout, condensed to 7 rows (F01, F02, F05, F06, F07, F11, MAT) with the note `7 OF 14 VALUES READ FROM THIS SHEET`, sits inside layer 02's text and fills in when layer 02 is active.
  - The separation uses the same spring (`useSeparation.ts`), and the stacked layer numbers fade in as the planes part, so they never pile up.
  - Reduced motion: planes apart, states switch without scrubbing.
- Without JavaScript the static stacked layout is shown at every width (never hydrated when JavaScript runs).

**Copy:** in `content/site.ts` under `layers` (heading, four layers each with tag, title, body and a short specification list, the extraction readout, agent names and outcome terminals). This copy was written to the founder's brief and is listed in section 12 for review.

### 6.4 How it works

- White. Label: `03 / HOW IT WORKS`.
- Heading: `From a drawing to a decision, in five steps.`
- Five equal cells in one row on desktop, separated by vertical hairlines, each cell with a top hairline. Tablet: 2 columns. Mobile: stacked.
- Each cell: mono numeral, a 32px line icon drawn on a 32px grid, title (Heading style, smaller: 1.25rem), body (Small).
- The heading sits 32/40/48px (mobile/tablet/desktop) above the flow line.
- A single horizontal hairline with an arrowhead runs across the top of all five cells and draws left to right at an even pace (0.8s, linear) when the first cell enters the viewport. Each cell slides 14px in from the left and fades in (300ms, `--ease-out`) at the moment the line's tip reaches its left edge, together with its left separator; the bottom rule draws just behind the line, and the arrowhead appears as the line finishes. All done in about 1s, once. On tablet the cells of the second and third rows follow at 160ms each in reading order. Reduced motion: everything appears at once, without travel.
- Phones (founder's mobile round): the same list restyled below 768px. Each step has its numeral and 32px icon on one row, then title and body; no separators; 36px between steps. The horizontal line and bottom rule are hidden; a vertical 1px ink line runs down the left edge to a filled arrowhead 24px below the last step. Scroll draws it (scrubbed), its tip held at 75% of the viewport height (`PHONE_TIP`), and it never retracts. As the tip reaches each step, a 16px tick draws out from the line (200ms) and the step fades in and slides 14px out from it (300ms, `--ease-out`), once. Reduced motion: drawn and shown at once. The heading sits 32px above the first step.

**Copy**

| No. | Title | Body |
|---|---|---|
| 01 | Connect | Drawings, bills of material, quotations and purchase records come in as they are: CAD exports, PDFs, scans and spreadsheets. Nothing has to be cleaned first. |
| 02 | Read | The engine reads every drawing the way an experienced engineer would: geometry, dimensions, tolerances, material, finish, notes and revision history. |
| 03 | Link | Every part is linked to where it is used, what is similar, who supplied it and what it cost. |
| 04 | Find and automate | Ask in plain words and get the answer in seconds, with the evidence. Routine data entry is done for you. |
| 05 | Compound | Every quotation, award and review is recorded and reused. The system becomes more useful with each decision made on it. |

### 6.5 Drawing Intelligence Engine (pinned scroll)

This is the centre of the site and the hardest part to get right.

**Structure**
- Background `--blue-deep`, white text, `--line-on-dark` hairlines.
- Opens with a short intro that scrolls normally: label `04 / DRAWING INTELLIGENCE ENGINE`, heading `Everything starts with the drawing.`, body `Most of what decides a part's cost, quality and lead time is fixed on the drawing. We built the engine that reads it.` The heading (columns 1 to 7) and the body (columns 9 to 12) share a top line, at the standard distance below the label.
- Then a pinned stage: the section is `PANELS x 90vh` tall, with an inner container that is `position: sticky; top: 0; height: 100svh`. Scroll progress through the section selects the active panel. `ENGINE_PANEL_VH = 90` is a named constant.
- Stage layout on desktop: left visual pane on columns 1 to 7, right text pane on columns 9 to 12, a vertical hairline at column 8. A numeral rail (`01` to `08`) runs down the far right edge; the active numeral is white, the rest are muted, and a short horizontal tick slides to the active one.
- The visual pane is a fixed 4:3 frame, chamfered top-right (`--chamfer-m`), with a 1px `--line-on-dark` outline. Drawings are white sheets, which is why this section is blue.

**Sky** (founder, Engine round; `EngineSky.tsx`, `sky.module.css`). In the pinned stage the drawing frame floats on a halftone sky, as the Supplier plant diagram floats on its dithered sky. From 1024px, and on landscape tablets, the sky fills the visual pane's zone: from the frame's left line to the column-8 divider, and from the nav line to the bottom frame line, so every edge of it is a sheet line. The frame is centred in it, at least 48px from its sides (32px below 1280) and `--reserve / 2` from its top and bottom: at 1468x708 the zone is 855 by 588 and the frame 656 by 492, with 99px of sky beside it and 48px above and below. On portrait tablets the sky is a band 32px deep round the frame, from frame line to frame line. The square image covers the zone anchored at its top (`SKY_FOCUS = '50% 0%'`): cloud left and right, open sky at the upper right. On the sky every white sheet has a 1px `--blue-night` outline, which dissolves with its layer, so it never melts into a white cloud; the blue panels (07, 08) keep their `--line-on-dark` outline. Lazy, decorative, `--blue-night` until it loads; fetched with the drawings ahead of the stage. Phones (founder, mobile fix round; the stacked list below 768px, with or without JavaScript) give each panel's visual its own plate of the same sky, from screen edge to screen edge: the frame keeps the content box (296px at 360), with the margin and gutter (32px) of sky beside it and 56px above and below, where the cloud shapes read. The square is drawn at a fixed 600 CSS px (`PHONE_SKY_PX` in `EngineSky.tsx`, `variant="phone"`), not stretched to the plate, so its dots stay whole: a 2x phone shows the 1200 file 1:1 and a 3x phone the 1800, a 4px pitch either way, and all eight plates share the one file (21 KB). Each panel shows its own patch of the square (`PHONE_SKY_FOCUS` in `EngineVisual.tsx`), so the sky changes as the list scrolls; the blue panels (07, 08) sit on mostly white cloud. A phone held landscape, wider than the square, covers it instead. The white sheets take the `--blue-night` outline there too (`--sheet-edge`). From 768px the list (JavaScript off) keeps its plain frame.

**Hatching** (founder, Engine round). Each panel's tag and title stand beside a hatched box, as on the Supplier Products titles: `hatch` in `--blue-signal`, 6px apart, in a `white/40` outline, as tall as the tag and the title, its direction alternating from panel to panel. In the pinned stage from 1024px it hangs in the gap between the divider and the text, 16px from the text, so the text keeps its column edge; elsewhere it stands at the content edge (20px wide on phones, 24px from 768px) and the tag and title step in beside it.

**Transitions between panels**
- Text: outgoing fades and moves up 12px, incoming fades and rises 12px, `--t-base`.
- Visual: cross-dissolve over `--t-base`, except the two special transitions below.
- Changes are driven by the active index, not scrubbed frame by frame, so each transition always completes cleanly even on a fast scroll.

**Panels**

| No. | Title | Body | Visual |
|---|---|---|---|
| 01 | It starts with one drawing. | A drawing decides most of what a part will cost and how hard it will be to make. Geometry, tolerances, material, finish and notes are all there, in a file nobody can search. We begin by reading it properly. | One drawing, filling the frame. |
| 02 | Then every drawing you have. | Decades of drawings across sites, formats and templates, including scans and hand-marked prints. The engine processes the full archive, so a part designed fifteen years ago is as easy to find as one released last week. | A 2 by 2 grid of four drawings. |
| 03 | However messy, the signal comes out. | Skewed scans, stamps, faded prints and handwritten revisions. The engine locates and extracts what matters: dimensions, tolerances, material, surface treatment, title block and revision. | One messy drawing with the annotation animation. |
| 04 | Buy with evidence. | Search millions of parts in seconds. Find every similar part you have bought before, what you paid and from whom. Set a benchmark before the enquiry goes out, compare supplier quotations on equal terms, and consolidate parts that differ only in name. | Placeholder: two similar drawings side by side. |
| 05 | Estimate and quote from your own history. (`For suppliers`) | A new enquiry is matched against past jobs with similar geometry, material and process. Estimators start from real costs and real routings, and the quotation goes out while the customer is still deciding. | Placeholder: one drawing with a cost breakdown strip beneath. |
| 06 | Stop paying for the same mistake twice. | Reuse a proven design before drawing a new one. See which features caused rejection, rework or cost overruns on similar parts, before the drawing is released. | Placeholder: one drawing. |
| 07 | Carry what the shop floor learns back to the drawing. | Defects, deviations and process changes are linked to the parts and features they came from. The next process plan starts from what the last one learned. | The section detail shrinks onto a stack of drawings, wired to the parts database and an analytics dashboard, following the scroll. |
| 08 | For every industry that builds from drawings. | Machinery and capital equipment, automotive and electric vehicles, aerospace and defence, electronics, energy and heavy engineering. If the work begins with a drawing, the engine applies. | Blueprint image (white lines on blue). |

**Visuals now use the founder's drawings** (keys in `content/site.ts`): 01 `drawing-01` flange assembly; 02 grid of `drawing-01`, `drawing-02`, `drawing-05` (the bucket assembly's first sheet) and `drawing-04`, with `drawing-01` top-left for the shared transition; 03 annotation on `drawing-02` (the scan-like transmission layout); 04 pair `drawing-01` and `drawing-04` (two flanges); 05 `drawing-04` (it carries a bill of materials) with the cost strip, proportions only and no figures: five parts in blue section hatching with a signal-blue outline, neighbours hatched in opposite directions and at different spacings (4, 5, 6, 5, 7px), each numeral on a white plate; each part wipes in from the left (the clipping window slides in while the hatch slides back by as much, so the lines stand still); 06 `drawing-06` (the bucket assembly's second sheet: sections through the hinge pins and an isometric view, a proven design); 07 a detail crop of `drawing-01`'s section view; 08 `blueprint`, generated from `drawing-02` as white linework on `--blue-deep`.

**Panel 04: matching connector (`PairMatch.tsx`).** Founder, motion round: "more cool and detailed" than the plain bracket. Three features are measured off the real image files and marked on both flanges: the outer diameter, the bolt circle and the bore. A `--blue-signal` hairline traces each circle from a 5px blue square marker; orthogonal leaders run from the markers into a central node of three cells labelled `PCD`, `BORE` and `OD` (`site.engine.match`; no figures); then a short 3px dash runs each leader into the node from both drawings at once, and as it arrives that cell's ports fill and the cell is outlined in blue. Node at 40ms, circles from 60ms (340ms each, 45ms apart), leaders from 220ms (300ms), dashes from 500ms (260ms), the last cell matched at about 0.95s. Side by side the node sits under the gap between the sheets; on phones it sits in a band between the stacked sheets (frame 296 by 447 at 360). Reduced motion and no JavaScript: the finished state.

**Panel 07: from the shop floor to the drawing (`ArchiveVisual.tsx`).** Founder, motion round: a stack of drawings appears behind the drawing "like a folder" and it is "connected to the database"; then (founder, later) no tilt, the sheet "just shrinks", the dashboard is analytics rather than "shop floor", and the whole panel is a scroll animation, not a standalone one. On a `--blue-deep` frame, one timeline of paused Web Animations (transform and opacity, the connectors' stroke drawing) seeked by scroll: in the pinned stage by the stage's progress within panel 07 (`StageProgressContext` and `panelProgress` in `stageProgress.ts`, provided by `EngineStage`), complete at 80% of the panel and held; in the stacked list (phones) by the frame's way into view, complete as its centre reaches the middle of the screen. Scrolling back runs it backwards. In order along the scroll:
- the flat detail crop, exactly as before;
- the detail pulls back to the whole flange sheet, which shrinks flat to 0.42 of the frame, on the left (no tilt);
- four plain sheets with a drawing border step out behind it, up and to the right like a folder of drawings, each further back tinted a little more blue (drawings on them would show only a strip inside the margin);
- the parts database icon lands, a hairline with 5px white square ends draws to it from the stack, then the analytics dashboard (the monitor icon) lands beyond it, wired the same way;
- a 12 by 3px white pulse runs from the analytics to the database, then on to the drawings: what is learned goes back to the drawing.
- Small mono captions, `DRAWINGS`, `PARTS DATA`, `ANALYTICS` (`site.engine.archive.labels`), sit under the row where the frame is at least 440px wide.
- Reduced motion shows the composition at once; no JavaScript the flat crop. The drawing and the icons are fetched and decoded when the section is within 150% of the viewport. No glowing cells over it.

Each panel also carries a mono tag above its title: panels 01 to 03 `THE ENGINE`, 04 `PROCUREMENT`, 05 `ESTIMATION AND QUOTATION`, 06 `COST AND REWORK`, 07 `PROCESS`, 08 `INDUSTRIES`. Panel 05 also carries a small outlined label, `FOR SUPPLIERS` (`audience` in `content/site.ts`; founder, copy round), so it is clear the rest of the page speaks to manufacturers who design products; it follows the tag and drops whole onto its own line where the line is too short.

**Special transition, panel 01 to 02.** The single drawing does not fade out. It shrinks into the top-left cell of the 2 by 2 grid (shared layout animation, 340ms, `--ease-in-out`), and the other three drawings fade in over 180ms after it lands, staggered 40ms, so the grid is complete at about 0.6s (founder, motion round: "the animation has to speed up"; first 600ms and 80ms). Reversing the scroll reverses the move in about 0.46s. In the phone list the single drawing holds 250ms before it shrinks.

**Special behaviour, panel 03: highlighter (`AnnotationOverlay.tsx`).** Founder, motion round: "make it feel like actual highlighting, not just a cursor clicking it"; the travelling cursor is gone.
- Plays when panel 03 becomes active. Replays each time the panel is re-entered.
- Each region is swept by a translucent marker band in its colour, at 33 to 39% strength, multiplied onto the sheet (`mix-blend-mode: multiply`) so the black linework stays black beneath. The band is 2 to 3.5px taller than its region, with slanted chisel ends, a small bulge where the pen lands, a ragged tail where it lifts and faintly bowed edges: all geometry, no blur, shadow or gradient.
- Each band wipes on by a scale from its landing end: the first at 140ms, then one every 105ms, each over 160 to 220ms by its length, so the pass is done at about 0.87s. The upright `6 1/4` dimension is swept bottom to top, along its text.
- Six regions, cycling through `--hl-amber`, `--hl-cyan`, `--hl-rose`, `--hl-lime`.
- **No text, labels or tooltips appear on the image.** Only the highlights.
- Regions are stored in `content/site.ts` as normalised `[x, y, width, height]` values between 0 and 1, so they can be re-authored when the real drawing replaces the placeholder.
- Reduced motion and no JavaScript: all six highlights at once.

**Mobile.** No pinning. Panels stack vertically, each one a unit (founder's mobile round): a hairline opens the panel, then number and tag, title, visual (floating on its plate of halftone sky; see Sky), body, so the hairline never sits between a panel's text and its own visual and the title stays on screen while the visual plays. 24px inside a panel, about 81px between panels (48 + hairline + 32), nothing after the last. Panel 04 stacks its two sheets in a taller frame with the bracket on the right; panel 05's frame is square on phones so the sheet keeps its width above the strip, and the legend stays at 10px. The 2 by 2 grid and the annotation animation still run when they enter the viewport. The intro's heading-to-body gap is 32/40px and the first panel starts 32px below it. Each sky plate adds 112px to its panel at 360 (plates 334px tall, 560 for panel 04, 408 for panel 05).

### 6.6 Machine vision (quality assurance)

Added by the founder in the second round: machine vision for quality assurance is the second wedge, alongside the Drawing Intelligence Engine.

**Structure**
- White, construction lines on. Label: `05 / MACHINE VISION`. About one screen tall on desktop.
- From 1280px: the mono tag, the heading, the body and two spec rows (in the dense Architecture style) sit in the left half; the inspection view fills the right half, its left edge on the 50% construction line. From 1024 to 1279px the tag and heading run across the top, with the body beside the view. Below 1024px everything stacks, the view after the text.
- Founder, mobile fix round: the four capability cells that ran beneath (Detect, Measure, Verify, Trace) are removed, with their copy; the section ends with the inspection view.

**The inspection view (`InspectionView.tsx`)**
- Founder, vision round: the founder's photograph of a machined hub (`vision-hub`) in a `--chamfer-m` frame, its every feature stored once in normalised image coordinates in `geometry.ts` (re-measure them to change the photograph). Wide frame 600:440 showing the whole photograph (768 to 1023px and from 1280px); compact 360:328, cropped to 94% of its width (phones and 1024 to 1279px), marking each check by reference only so text stays at 10px. The hub's printed brand mark is retouched out of the served image (section 8), so it never shows, in any state. (Before: an original line drawing of `drawing-03`'s turned part with that drawing's own values.)
- The overlay, 1px white hairlines and mono labels on the photograph: the part's outline (130 points traced from its own pixels, within 2px of the edge) and centre line, which trace in behind the scan line; corner brackets that lock onto C01 the disc spline and C02 the spoke flange, each led to a tag `C0N / IN TOLERANCE` (the name above it in the wide layout); C03, the overall length, dimensioned between the end caps with arrowheads and extension lines. No values: the photograph has no drawing, and measured readings are never invented.
- A surface finding, D01, drawn by the overlay (the photograph's surface is clean there): a scratch's contour and its box in `--blue-signal`, led to `D01 / SURFACE / HOLD`, the view's only accent. The status bar then posts `RESULT / HOLD`. The highlight colours are not used here.
- The results readout (two columns wide, four rows compact) sits on the photograph's dark lower part, on a flat `--blue-night` panel at 50% from its top rule to the foot of the frame (a flat colour, not a gradient), so every text role measures 5.6:1 or better against the photograph (white 7:1 or better; the hold chip, white on signal blue, 6.97:1).
- Motion: plays once 30% of the view is in sight and replays once it has left the viewport entirely. The scan sweeps the part in 0.64s (linear) from 0.1s, the outline tracing in behind it through a clip whose edge travels with the scan; brackets close from 1.3 scale over 0.16s as the line clears each feature (C01 at about 0.21s, D01 at 0.51s, C02 at 0.67s), then the leader, terminal and tag (about 0.11s later) and the readout row; the length draws from its centre outward as the line leaves the part (0.72s); the result posts at about 0.94s, the pass done in about 1.0s (founder: "very fast", then "slightly faster"; first a 3s sweep, then 1.26s). Transform, opacity and stroke drawing only. Reduced motion and no JavaScript show the end state with no scan line.

**Copy** (written to the founder's brief; listed in section 12 for review)
- Tag: `QUALITY ASSURANCE`
- Heading: `Inspection that knows what the part should be.`
- Body: `Line cameras see each part as it passes. The vision system checks it against the drawing it was made from, so a defect is judged by the part's own tolerances, not a generic rule. Every result is kept with its image and linked to the part, batch and machine that produced it.`
- Specs: `INPUT` Images and video from line cameras; `OUTPUT` Pass, hold or reject, with the image and the reason.

The four capabilities (Detect, Measure, Verify, Trace) were removed by the founder (mobile fix round).

### 6.7 Deployment

- White. Label: `06 / DEPLOYMENT`.
- Heading: `Runs where your data is allowed to be.`
- Three columns. In each: a chamfered tile (`--chamfer-m`) showing the founder's image for that option (founder, overriding the original white line icons and the "do not use the WhatsApp logo" note): `deployment-01` a server rack inside a square frame, `deployment-02` a white watercolour cloud, `deployment-03` the WhatsApp glyph on a slate tile, each a white motif on a deep blue ground. Below the tile: mono numeral, title, body (Small). From 768px each tile fills its column, up to 320px and never taller than `100svh - 27.5rem`, so the section fits a 708px laptop screen (268px at 1468x708, 276 at 1440x900, 320 at 1920). The tile is a fixed square box with `--blue-signal` beneath until the image arrives; the image is lazy, decorative (empty alt, tile `aria-hidden`).
- Tiles reveal in order, 100ms apart, each fading and rising 12px over 300ms; inside each frame the image settles from scale 1.04 to 1 over 400ms (`--ease-out`). The text follows 80ms later, staggered 40ms. All three are in place within about 0.9s. Reduced motion: opacity only.
- Phones: a 112px tile with `--chamfer-s`; the numeral sits level with the tile's top edge and the title with its bottom edge, beside it; the body runs full width beneath. 32px from the heading to the first option, 40px between options.

**Copy**

| No. | Title | Body | Icon idea |
|---|---|---|---|
| 01 | On your premises | The platform can run entirely inside your own network. Drawings and commercial data stay within your walls. | A square inside a square (a server within a boundary) |
| 02 | On our inference cloud | Or run on Utopian's own inference cloud, built for efficiency, with encryption, access control and audit logging as standard. `[CONFIRM]` | Three stacked horizontal bars with a node |
| 03 | On WhatsApp | Our agents also work where your teams already talk. Send a drawing or a question on WhatsApp and the answer comes back in the same chat. | `deployment-03`, the founder's WhatsApp tile (originally: a speech rectangle, no WhatsApp logo; overridden by the founder). |

### 6.8 Integrations

Added by the founder in the fourth round (brief: `INTEGRATIONS_SECTION.md`). What it must signal: no migration, no heavy customisation, working from the first day.

**Data.** One array, `integrationGroups` in `content/site.ts` (served as `site.integrations.groups`), is the single source for the schematic, both detail-page tables and the count (`INTEGRATION_COUNT`, 31). Adding or removing a name re-flows the drawing and updates the count with no other change (checked: one more name in group A adds one 24px row to every arrangement and the title block reads 32; in the wide drawing a name added to the shorter group of a pair grows its band by less, or not at all). Six groups, each with a tag, name, direction relative to the engine, side and systems:

| Tag | Group | Direction | Side |
|---|---|---|---|
| A | Drawing formats | in | left |
| B | PDM and PLM | in | left |
| C | ERP and accounts | both | left |
| D | Enterprise procurement | both | right |
| E | Trade and classification | out | right |
| F | Everyday tools | both | right |

The systems themselves are listed in the data and on the page (section 6.11). `holds` and `gains` feed the detail page. Direction words (`reads`, `writes`, `reads and writes`) are in `site.integrations.directions`. System names are set in IBM Plex Mono. Founder, logo round: in the schematic each system that has one is followed by its vendor's logo (`integrationLogos` in `content/site.ts`, keyed by the system's name; the formats in group A have none). Each name is a claim that it works today (section 12).

**Section (`components/integrations/IntegrationsSection.tsx`)**
- White. Label: `08 / INTEGRATIONS` (07 before the ROI calculator was added, supplier round). The heading keeps the shared distance below its label (`--section-pad-top`); only the bottom padding is reduced, to 96, 72 and 56px (the brief asked for both; the label rhythm is the founder's earlier rule).
- Copy (`site.integrations`, simpler English from the founder's copy round): heading `Works with the systems you already run.`; sub-line `Nothing to replace and nothing to move. We read from your PLM, ERP and folders, and write the results back.`; three points, `01 No new screens`, `02 Better data in your systems`, `03 Start in days` (mono numeral, title in body weight 500, one line of Small text; the numerals are `aria-hidden` because the list numbers them); `Read how it works`, the primary blue button (founder, after review), to `/integrations`.
- Layouts:
  - From 1440px: text in columns 1 to 4, the schematic in 5 to 12 with its top on the heading's cap line. At 1440x900 the content ends about 826px below the section rule, just inside the 828px under the nav; since the text grew (founder), the title block and closing line sit under the bottom frame line (780px below the rule) until the page scrolls about 44px more. At 1468x708 it takes about 190px of scroll to reach the closing line.
  - 1024 to 1439px: heading and sub-line side by side (the sub-line's cap line on the heading's), then the three points in quarters 1 to 3 so the quarter lines divide them, the link closing the row in quarter 4; the schematic at full width beneath.
  - 768 to 1023px: heading and sub-line side by side, the points as hairline rows with their text in the right half, then the schematic.
  - Phones: everything stacked.
- The closing line `Any other system, through a CSV or Excel export.` is set by the schematic, under the drawing.

**Schematic (`components/integrations/IntegrationSchematic.tsx`, `components/integrations/schematic/`)**
- A server component rendering three arrangements, swapped by CSS with `HydrateWhen` (only the visible one is hydrated): wide from 1024px, two columns from 768 to 1023px, one column on phones. `geometry.ts` holds the pure layout functions (`layoutWide(data, W)`, `layoutStacked(data, W, cols)`), `data.ts` fills the title block and accessible names from the copy, `parts.tsx` the shared shell, timeline, group block, title block and travelling dash, `schematic.module.css` the hover and focus colours.
- Parts, as the brief: the engine block (`--blue-deep`, white mono capitals, `--chamfer-m`); group blocks (tag letter in an outlined square, group name in the label style on a `--line-strong` hairline, then 24px rows on `--line` hairlines). Type (founder, after review: "bigger", titles "a bit bolder"), the `T` scale in `geometry.ts`: system names 14px Plex Mono 400; group titles 14px Plex Mono 600 in capitals at 0.08em (13px on phones, where "TRADE AND CLASSIFICATION" at 14px is wider than the column); the engine title and port letters 14px 600; the dimension label and title block 13px 500. Baselines come from Plex Mono's cap height (`capBase()`), so capitals sit centred in their rows and tag squares. The engine title (`UTOPIAN AUTONOMY INTELLIGENCE ENGINE`) wraps by words to the block's inner width: UTOPIAN / AUTONOMY / INTELLIGENCE / ENGINE in the slim wide block, two lines in the stacked bands; a 5px terminal at each row's end facing the engine; a rail joining a group's terminals; one orthogonal trunk to the engine port; filled direction marks; the dimension line `YOUR SYSTEMS STAY IN PLACE` with arrowheads and extension ticks; the title block `INTEGRATION SCHEMATIC` / `SYSTEMS AND FORMATS: 31` / `SHEET 08` (count and sheet from the data). The whole drawing sits on a white ground, so the construction lines stop at its edge.
- Logos (founder, logo round): each sits at the end of its row, centred on the name's first line, and a group's logos share one right edge: where the longest name would end before the terminal (left-hand groups) or the row's outer end (right-hand groups and the stacked layouts). They are the vendors' own marks, single colour in `--ink`, 9 to 15px tall by shape (wordmarks such as SIEMENS, EPICOR and JAGGAER at 9px, symbols at 13 to 15px; odd heights, so a mark centred on the line lands on whole pixels), 10px after the text. Where a brand pairs a symbol with a wordmark, only the symbol is shown (PTC, Coupa, Thomson Reuters); Infor's white lettering on a red block becomes ink lettering. A name with a logo wraps a few characters shorter, so its first line leaves the logo room, and the layout still depends only on the data. All 18 marks are one lossless WebP sprite (`public/logos/`, about 28 KB, drawn at 3x), each cut out by a nested `<svg>` viewport, so the drawing makes one request; they are decorative (`aria-hidden`), the name being the text. On hover they stay ink like the names, and fade with their row in the entrance.
- Wide: 703px tall at every width, laid out in real pixels from the measured width down to a minimum computed from the data (860px today, with the logos; at 1440 the 856px box shows it scaled by 0.995; 875 at 1468); a narrower box scales the drawing down rather than squeezing it. Groups are paired in bands, A with D, B with E, C with F, aligned by their trunk point, so each pair's rails share a midpoint, all six trunks are straight and the ports line up across the engine, with their tag letters beside them. Rails sit on the quarter lines once the drawing is at least 1160px wide. The engine is a slim block, 154px at 856 wide (at least 150, so INTELLIGENCE fits inside its insets), at most 240px; the trunks take the rest. The closing line sits beside the title block, on the baseline of its last row.
- Tablet: two columns, A to C and D to F, each on its own bus from a port on the foot of an engine band across the top; 726px tall. The title block fills the space under the shorter column. Phones: the engine band at the top and one bus down the left edge with A to F hanging off it, each with its direction mark where it joins; no dimension line; the title block stays; 1275px tall. The phone layout is drawn for a 296px column (360px phones); narrower phones scale it down slightly. Port letters appear only in the wide drawing (a stacked port serves several groups).
- Long names wrap at a fixed number of characters (25 on phones, 28 on tablets, 34 wide, fewer by the logo's width where there is one; wide, only "Microsoft Dynamics 365 / Business Central" and "Thomson Reuters / ONESOURCE Global Trade" wrap; a no-break space in the data keeps "Dynamics 365" together), so every arrangement's height depends only on the data and the server markup never shifts the page. Without JavaScript the server layout (856, 656 or 296px wide) is centred in its box at its fixed height.
- Direction marks sit at the trunk ends, as in the Platform diagram: `in` has its tip at the engine, `out` at the rail, `both` one at each end; an end without a tip gets a junction dot.
- Entrance, once, about 0.8s (founder, motion round: "very fast"; first 1.8s), starting 24px before the drawing enters the viewport (`lib/useEntrance.ts`, shared with the Platform diagram); rows step 20ms with each group's cascade held to 0.1s: the engine fills, trunks draw outward from the ports, rails draw from their midpoints, each group's rows fade in top to bottom 30ms apart, the dimension line draws from the centre outward, then the title block and closing line land. On phones each group starts as the bus reaches it.
- Hover and focus: each group block is focusable (tab order A to F) with an accessible name from `schematic.groupLabel`, for example `ERP and accounts, reads and writes, 7 systems`. Hovering or focusing it turns its whole circuit (leads, rail, terminals, trunk and port) `--blue-signal` and drops the other groups to 40% opacity, over `--t-fast`, and a 3 by 12px dash travels once along the trunk the way the data moves (for `both`, in and then back out; on the stacked layouts it continues along the bus to the engine port). Hovering a row narrows that to the one system's path: the other rows return to ink (`:has()`). The focus ring is a 2px `--blue-signal` rectangle drawn in the SVG, 6px outside the block. Touch has no hover. Reduced motion: everything shown at once, no dash.
- The drawing's accessible name (`schematic.label`) is filled from the data: the system count and the number of groups.
- Glowing cells (section 7): the engine block, wide and stacked, is one of the blue surfaces. Its cells (`EngineCells.tsx`, a wrapper round `SvgGlowCells`) sit above the fill and below the title and ports, clipped to the block, and land with the fill in the entrance. They are `--blue-signal`, and `--hover-orange` in the Supplier view (the source's `glow`, set by `IntegrationsSection`).

### 6.9 Platform at a glance (horizontal infographic)

- White. Label: `09 / THE PLATFORM`.
- Heading: `One engine. Every function that depends on the drawing.`
- A single horizontal diagram built as inline SVG in `PlatformDiagram.tsx`, spanning the full content width. It reads left to right in three bands.

```
 INPUTS                     ENGINE                          OUTCOMES

 Engineering drawings  ─┐   ┌──────────────────────┐
 Bills of material     ─┤   │ DRAWING INTELLIGENCE │   ┌─▶ Procurement
 Enquiries, quotations ─┤   │        ENGINE        │   ├─▶ Estimation and quotation
                        ■──▶│                      │──▶■─▶ Cost and rework reduction
 Purchase history      ─┤   │ 01 Read   02 Extract │   ├─▶ Process optimisation
 Quality and           ─┤   │ 03 Structure 04 Link │   └─▶ Quality assurance
 production records     │   │                      │   ┆
 Line camera images    ─┘   └──────────────────────┘   ┆
                        ▲                              ┆
                        └┄┄ every decision returns to the engine ┄┄┘

 DELIVERED:   On-premise   ·   Inference cloud   ·   WhatsApp
```

- Six inputs and five outcomes (founder, second round): `Line camera images` follows `Quality and production records`, and `Quality assurance` is the fifth outcome, so the summary covers both wedges, drawing intelligence and machine vision quality assurance. Because Quality assurance is last, the dashed return line starts from it: inspection results feed back to the engine.

- Input and outcome nodes: white rectangles with a 1px `--line-strong` outline, chamfered top-right, mono labels.
- Engine node: `--blue-deep` fill, white text, larger, chamfered. Its four verbs sit in a 2 by 2 grid inside it.
- Connectors: 1px orthogonal lines only (horizontal and vertical segments, no curves, no diagonals except chamfers), small filled arrowheads.
- The return line runs along the bottom from outcomes back to the engine, dashed, with the label in mono.
- The delivery strip sits beneath, separated by a hairline.
- Animation on entering the viewport: input nodes reveal, connectors draw left to right (stroke-dashoffset), the engine node fills, connectors continue to outcomes, outcome nodes reveal, then the return line draws right to left. About 0.65 seconds in total, once (founder, motion round: "very fast"): the timeline is written at its original 2.3s pace and played at `PACE = 0.28` (0.5 before). It starts 24px before the drawing enters the viewport, in both orientations. A reload or browser-restored scroll with the drawing already in view shows it complete at once. Type (founder: "slightly more bold, like section 7"): band titles, `DELIVERED` and the engine's verbs in Plex Mono 600; node labels, stations, the return note and the verb numerals 500.
- This diagram must not resemble a product-box-over-value-chain layout. It is inputs, engine, outcomes, loop.
- Below 1024px (founder's mobile round) the diagram is the same drawing turned to read top to bottom, with no horizontal scroll at any width (the `Scroll →` hint is retired). The inputs stub into a spine on the left; the spine drops into the engine and then feeds the five outcomes; the dashed return line runs round the bottom and up a lane on the right, its label set along the lane reading upwards, and back into the spine just above the engine. The delivery strip sits beneath with the stations stacked. Phones use the full content width; from 600px of content width (tablets) the drawing stops at the 75% construction line, which carries the return lane. The entrance runs the same sequence top to bottom at the same pace (about 0.65s, once).

```
   INPUTS
┌─ [Engineering drawings          ⟋]
├─ [Bills of material             ⟋]
├─ [Enquiries, quotations         ⟋]
├─ [Purchase history              ⟋]
├─ [Quality and production records⟋]
├─ [Line camera images            ⟋]
│
├◀┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┐
│  ENGINE                          ┆
▼                                  ┆
[ Drawing intelligence          ⟋] ┆  every decision
[ 01 READ      │ 02 EXTRACT      ] ┆  returns to the
[ 03 STRUCTURE │ 04 LINK         ] ┆  engine (along
│  OUTCOMES                        ┆  the lane)
├─▶[Procurement                 ⟋] ┆
├─▶[Estimation and quotation    ⟋] ┆
├─▶[Cost and rework reduction   ⟋] ┆
├─▶[Process optimisation        ⟋] ┆
└─▶[Quality assurance           ⟋] ┆
┆                                  ┆
└┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┘
────────────────────────────────────
DELIVERED          ■ On-premise
                   ■ Inference cloud
                   ■ WhatsApp
```

### 6.10 Footer

- Background `--blue-night`, white text, `--line-on-dark` hairlines. Minimum height `max(80svh, 100svh - nav height)`. Cursor grid active (section 7).
- Founder, second round: the photograph `footer-01` ("Blueprint to metal": a gantry crane half drawn in blueprint lines, half finished steel) fills the whole footer as a full-bleed background, and every footer element sits on top of it. Layers, bottom to top: night-blue base, photograph (`object-fit: cover`, lazy, focal points in `content/site.ts`: `50% 82%` from 768px, `40% 70%` below), one night-blue legibility overlay, the cursor grid, then the rule and all text. The overlay is `radial-gradient(ellipse 40% 50% at 57% 40%, rgb(7 25 63 / 0.34) 0%, rgb(7 25 63 / 0.86) 88%)` from 768px (lightest over the grab and the works, full strength wherever text sits) and a flat `rgb(7 25 63 / 0.8)` below. Every text role is verified at 4.5:1 or better against the actual pixels behind it.
- Founder, later: the photograph looked soft, so from 768px it is zoomed out slightly. It spans the right 80% of the footer instead of the full width, so it is enlarged 20% less and more of the crane shows, and its left edge dissolves into the night blue through a mask (`linear-gradient(to right, transparent, #000 22%)`) under the text, where the overlay is at full strength anyway. The overlay's radial centre moves to `63% 40%` to stay on the grab, and a second layer along the foot (`linear-gradient(to top, rgb(7 25 63 / 0.6) 0%, rgb(7 25 63 / 0.45) 22%, rgb(7 25 63 / 0) 42%)`) deepens the photograph behind the small print. Both are part of the one footer legibility overlay. Measured against the real pixels at ten sizes from 360x708 to 1920x1080, every text role passes (small print 7.4 to 7.8:1 and body 4.8:1 at 1468x708). Phones keep the full-bleed photograph and flat overlay.
- Top-left: label `10 / START` (`07 / START` in the Supplier view; the footer is otherwise the same in both views).
- Closing statement in Statement style: `Start with one drawing.`
- Body beneath (founder, copy round): `Send us one difficult drawing, or start a two-week pilot on one part family. We will show you what the engine finds.`
- Button (on-dark style): `Book a demo`, the same Calendly booking link as the nav's, in a new tab. The email stays in the contact lines.
- Contact details (founder, in `content/site.ts` under `footer`), marked up as `<address>`: email `info@utopianautonomy.com` (`mailto:`); phone `+91 96784 59743` (`tel:+919678459743`); `WhatsApp` to `https://wa.me/919678459743` (new tab, `rel="noopener noreferrer"`).
- Offices: `India`: `Office 14-L, 6th Floor` / `Navjivan Commercial Premises` / `Mumbai Central, Mumbai 400008` (shortened by the lead from the founder's full address, which adds the building society's legal name, "Co-op. Society Limited"). The United States office was removed by the founder (copy round).
- The framed visual slot on the right is removed (so the footer no longer uses the chamfer except on its button). The mono caption `Fig. 01 / Blueprint to metal` sits on column 1, just above the band rule, like a view label, from 768px wide and 800px tall only (on phones and short laptops it costs a row the sheet needs).
- Phones (founder's mobile round): the wordmark is set on two lines, UTOPIAN over AUTONOMY, weight 700, pure white, at one shared size `min(100cqw / 5.78, 18svh)` so AUTONOMY spans the content box edge to edge (about 51px at 360, 60px at 412). This overrides weight 500 for the footer wordmark on phones only; tablet and desktop keep one line at 500. At the end of the page the whole footer, label included, fits under the nav at 360x708 and 375x667; the phone gaps have their own values and shrink below 800px tall like the desktop ones, and the phone bottom inset is 24px.
- The statement keeps its cap trim and drops by `0.2375 × --t-heading-size`, so its cap line sits where every other section's heading does.
- At the end of the page (and after any jump to `#contact`) the whole footer sits between the nav and the bottom frame line, with its label on the frame's top line, on every desktop and tablet viewport down to 1366x650. On viewports shorter than 800px the vertical gaps tighten through a CSS-only `--short = max(0px, 800px - 100svh)` (from 768px wide): each gap gives up a fixed share of every pixel below 800, down to a floor (statement to body 28px, share 0.09, floor 16; body to buttons 40, 0.13, 20; buttons to caption 64, 0.35, 16; caption to band rule 16, 0.04, 10; band rule to wordmark 48, 0.20, 20; wordmark to small print 40, 0.15, 20). The top padding stays `--section-pad-top`.
- Bottom band above the frame line, separated by a hairline: left, the wordmark set very large (`clamp(3rem, 11vw, 11rem)`, Archivo 500, uppercase, tracking -0.03em, single line, allowed to run nearly the full width); beneath it a single row with `© 2026 Utopian Autonomy`, `[CITY, COUNTRY]`, and the section links repeated in mono.

---

### 6.11 Integrations page (`/integrations`)

The detail behind section 6.8 (brief: `INTEGRATIONS_SECTION.md` section 4), opened from the section's link. Same nav, frame and footer as the home page. Files: `app/integrations/page.tsx` and `components/integrations/page/` (`PageTop`, `PageBody`, `SectionIndex`, `Tables`, `SheetLines`). Copy: `site.integrationsPage`, with the groups, direction words and closing line shared from `site.integrations`.

- Metadata: title `Integrations | Utopian Autonomy`, description, canonical, and Open Graph and Twitter tags with the URL `/integrations` and the same share image as the home page (a page's `openGraph` replaces the layout's whole object, so the image is given again).
- Top sheet: `main` starts under the nav; the nav's hairline and the frame's top line form the sheet's top edge, so it has no rule of its own. The mono label `INTEGRATIONS` sits on that line (`SectionLabel` without an index: no numeral, no sheet number), the `h1` (the page's only one) in the Statement style on columns 1 to 8 at `--section-pad-top`, the intro in `t-body` at the 60-character measure, then the schematic at full content width. The 25, 50 and 75% construction lines run down the sheet and stop at the white grounds of the title, the intro and the drawing. The top sheet is not animated: it holds the largest paint.
- Body: a new sheet with a rule and plus marks; only the 25% line is drawn, from 1024px, between the index and the text.
  - From 1024px a sticky index on columns 1 to 3 (24px under the nav) lists the six numerals and titles in mono. The current one is in ink, with a 12px ink tick on the frame's left line sliding to it (transform only). One IntersectionObserver whose root ends 40% down the viewport flips the current section as its top crosses that line, even on a fast jump; it sets `aria-current="location"` and re-renders only when the section changes. The index is named by `indexLabel`.
  - Below 1024px the index is a compact list at the top of the body, not sticky: an `On this page` label, hairline rows at least 44px tall with a down arrow, two columns of three on tablets.
  - Text on columns 5 to 11 from 1280px, and 5 to 12 from 1024 to 1279px, where seven columns made the tables cramped; paragraphs keep the 60-character measure at every width. Each section opens on a hairline with its numeral, from the 25% line to the content edge from 1024px (section 01 opens on the body rule, level with the index's first row), across the content width below. Section titles are `h2`.
  - Points: a hanging 5px ink square, the lead sentence in weight 500 ink, the rest muted. Steps: hairline rows with mono numerals.
  - Tables: real tables with a strong top rule and hairline rows, no fills, mono first column, in the schematic's type: group names 14px Plex Mono 600 in capitals, system names 14px Plex Mono 400, 17px tag squares. The gains table (section 02) follows `gains.order` (ERP and accounts first). The systems table (section 05) is generated from the groups: tag (its head visually hidden), group, what the engine does, systems in Plex Mono, tag squares as in the schematic. On phones each row becomes a block with the column heads repeated as small mono labels (hidden from screen readers); nothing scrolls sideways.
  - The closing line under the systems table; section 06 ends with the primary `Book a demo` button (Calendly, new tab, overriding the brief's `Request a demo`).
- Foot: the trademark note in Small, muted, under a 40px rule, then the footer. Keep the note: it is what allows the names to be listed without a partnership.
- Reveals as on the home page, fast and once; readable without JavaScript.
- Hosting: the static export writes `out/integrations.html` beside an `out/integrations/` folder of route data. Vercel serves `/integrations` as it is; `scripts/serve.mjs` (the local preview) prefers the `.html` over a folder that has no `index.html`.

### 6.12 Link previews (Open Graph and Twitter cards)

Added by the founder: whenever the site's link is shared (WhatsApp, X, LinkedIn, Slack, iMessage), the preview shows the footer photograph with a line that makes people curious to click.
- Image: `footer-01` cropped to a 1200 by 630 band that holds the blueprint tower, the beam, the hanging grab and the lit works (`scripts/build-images.mjs`, `buildShare`), JPEG at about 150 KB (under WhatsApp's limit for large previews), written to `public/og/share-<hash>.jpg`. The content hash in the name means a changed image gets a new URL, since the platforms cache previews by URL. The photograph is used on its own, with no text set on it.
- Copy, in `content/site.ts` under `meta.share`: title `Utopian Autonomy`; description `The industrial world is learning to think for itself.` It speaks for the company, not the drawing wedge (founder: short, large, about changing how industry works). Alternates kept as comments: `Rewiring how the world makes things.` / `Every factory will think. We are building how.` The page's search description (`meta.description`) is unchanged.
- Tags (`app/layout.tsx`): `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale` (`en_GB`), `og:type`, `og:image` with its type, size and alt text, and the matching `twitter:*` tags with `summary_large_image`.
- Absolute URLs: `metadataBase` is `SITE_URL` when that environment variable is set (the custom domain, once there is one), else the production URL Vercel exposes during its build (`VERCEL_PROJECT_PRODUCTION_URL`), else the local preview server.

### 6.13 The OEM and Supplier views

Founder, supplier round. The home page has two views of everything below the nav: **OEM**, the default and the page as it was, and **Supplier / Manufacturer**. The footer is the same in both, except its sheet number.

- **One attribute decides it**: `data-view="supplier"` on `<html>`, absent for OEM (`lib/view.ts`). The head script sets it before first paint: the URL param `?for=supplier` (or `?for=oem`) wins, then a hash naming a Supplier section (every Supplier id starts with `supplier-`), then the last choice in localStorage (`ua-view`, read and written in try/catch).
- **Both views are server-rendered.** CSS hides whatever is marked `data-only` for the other view (`app/globals.css`), so the right one paints first with no flash, and the Tailwind variant `supplier:` styles an element in the Supplier view. Each view is a `ViewPanel`; only the panel on screen is hydrated (as `HydrateWhen`), so the other costs no script and starts no films. It is rendered live the moment the visitor switches to it.
- **Switching** (`components/view/ViewProvider.tsx`): the page under the nav fades out over `--t-fast`, the view changes, then it fades in over `--t-base` (opacity only, no layout jump; instant with reduced motion). A choice adds a history entry (`?for=supplier`, or no param for OEM), so the link is shareable and Back and Forward restore the view their entry was made in. On load the URL is settled in place. A link to a section in the other view (the footer's section links, say) switches to that view and then scrolls to it.
- **The toggle** (`components/view/ViewToggle.tsx`): a rectangular segmented control at the top-right of the hero, on the content edge one gutter below the nav, outside both panels so it stays put while the page fades. Two segments in the label style, `I'm an OEM` and `I'm a Supplier / Manufacturer` (`I'm a Supplier` below 768px), 1px white border at 40%; the chosen one is a white segment with `--blue-night` text. It sits on a translucent `--blue-night` ground (55%, no blur) so it reads over every film. It is a radio group: one tab stop, arrow keys move and choose, Home and End jump to the ends, and a 2px focus ring is drawn 4px inside the segment (white, or `--blue-signal` on the white segment). Its look comes from the attribute, so it is right before it hydrates. Without JavaScript it is not shown, since it could not switch anything.
- **Sheet numbers**: OEM sheets are 01 to 10 (the ROI calculator is 07). Supplier sheets are 01 to 06 and the shared footer is 07: labels carry `of: SUPPLIER_SHEET_COUNT`, which `SectionLabel` prints as `SHEET 0N / 07`.
- **Posters**: the OEM hero poster keeps its high priority. The Supplier poster's `<img>` is lazy; when the Supplier view is chosen before paint, the head script preloads it at high priority instead.

### 6.14 The Supplier view

Copy in `content/site.ts` under `supplier` (the founder's own words). Sections, in order:

- **Hero** (`supplier-hero`): the same `Hero` with the Supplier films (section 8) and its own nameplate: the mono eyebrow `For suppliers and manufacturers`, the headline `Quote right. Recover every rupee. Ship zero rejects.` set one sentence to a line, the sub-line (Small on phones, Body from 768px), the on-dark `Book a demo` (Calendly) and `See how it works` with a down arrow to the timeline.
- **01 What we do** (`supplier-what-we-do`): the statement with the OEM one's line reveal (`StatementReveal`), set in the Heading size on columns 1 to 9 (founder, after review: smaller), and cut to two sentences (founder, density round: "decrease the para length ... nobody reads that much"): `Utopian Autonomy reads your documents and connects to your machines. You quote from real cycle times, recover what you are owed and catch bad parts before they ship.` Nothing else: the money strip (four cells of `Where you lose money today` over `What changes`) and its footnote `Figures on this page are worked examples, not customer results.` were removed by the founder (film round, second review).
- **02 The plant we help you build** (`supplier-architecture`): heading `One system, from the machine to the invoice.` A layered diagram in HTML (`plant/PlantDiagram.tsx`), bottom to top, dense (founder: "denser", "deeper and solid blue", hatched blocks; then "the architecture diagram should come in a single screen", "denser horizontally", on "a good cool bg like the dithered blue cloud images").
  - **One screen.** The whole diagram (four layers, connectors, the hardware) fits under the nav in one view: at 1468x708 the sky panel is 472px tall (section 883px), 486px at 1280x720, 548px at 1024x768, 472px at 1920x1080, 736px at 768x1024. The heading's gap to the panel is 24px (32px from 768px).
  - **The sky.** The diagram floats on a panel the width of the content box filled with the dithered sky (`plant-sky`, 2400 and 1600px, from 768px; `plant-sky-tall`, 1080 and 720px, on phones, by a `<picture>` media query), `object-fit: cover` at 80% across so the pale clouds sit in the fourth quarter, lazy, empty alt, `image-rendering: pixelated` so the dither stays crisp (each 3px cell lands on about two device pixels at 1468x708; no filter). Night blue shows until it loads. The layers sit 12px inside it (20px from 768px, 24 by 28px from 1024px) with sky between every layer. The quarter lines continue across the sky in white at 28%.
  - **Blocks.** Layer 2 Utopian Edge and Layer 3 Utopian AI are Utopian's: chamfered, solid `--blue-deep` with a 1px `--line-on-dark` outline (it holds the edge where the sky is dark), the name panel (the first quarter, to the 25% line) in `--blue-signal` section hatching, items solid `--blue-signal` chips with white text (6.97:1). Layer 1 your shop floor and Layer 4 your business systems are the customer's: white plates with light blue section hatching and a blue outline, white chips with a blue outline, and the layer's name on a white plate. From 1024px each block is one row: name panel in the first quarter, items in one row beside it (the AI row wraps only below about 1280px). The layer notes sit under the name in `t-micro` (10px), on one line from about 1440px (`Your premises or our inference cloud`; `On the shop floor`, `Works offline`).
  - **Chips.** Every chip carries a mono code (`F1` to `F5`, `E1` to `E4`, `A1` to `A5`, `B1` to `B5`: the layer's letter and the item's place) in `t-micro` and its name in `t-small`; 36px tall, and the Edge and AI chips, which are buttons, 44px on phones. Every Edge and AI chip shows its one-line tooltip on mouse hover, keyboard focus or tap (one at a time; Escape, a second tap or a tap elsewhere closes it; `aria-describedby`; white, hairline outline; kept 16px inside the viewport).
  - **Connectors.** 36px rows (they grow only where a label wraps, on phones) from the 25% line: 1px dashed lines, white dashes over night-blue ones so they read on the dark sky and the pale clouds alike, with white arrowheads outlined in night blue; labels beside the line on small white plates in ink (19:1): `Reads` up and `Acts (feed hold / reject / alert)` down between floor and Edge; `Machine events, inspection results` up; `Writes results back` up. They draw from their source in the entrance, then their dashes travel the way the data moves (3s loop; still with reduced motion).
  - **Hardware, connected** (founder: "use the second camera photo", "connect lines to the box and the camera sensors"). The shop floor's fifth item is `Line cameras` (`images: ['line-camera', 'line-camera-2']`); the Edge layer carries `images: ['utopian-edge-box']`. From 1024px Utopian Edge and the shop floor end on the 75% line and the hardware stands in the fourth quarter straight on the sky (founder, after review: "remove the white backgrounds"; the renders are transparent), centred in a 10.5rem column: the Edge box (96px tall) level with the Edge block, the two cameras (56px) level with the shop floor (founder, after review: the box "a bit bigger than the cameras", the cameras "slightly bigger"; their boxes are held to 92 and 60px so the rows never grow, the box reaching 2px into the connector gaps). Leaders in the site's connector language, 1px night blue with 5px square terminals: the Edge block's edge to the box's render; the `Line cameras` chip across the block's edge to the first camera's render (each leader runs on to the render's edge, with its terminal there); and a dashed wire up the column's axis from the cameras to the box, drawn in the floor-to-Edge connector's entrance. Measured against the real sky pixels from 1024 to 1920px, the leaders over bare sky hold at least 5.7:1 on average and 3.4:1 over their worst 6px (graphics need 3:1). Below 1024px the box sits in the Edge block's top-right corner (80px tall, 96px from 768px) and the cameras (44px) follow their chip, with no plate, tied by a 16px leader.
  - **Orange cells on the sky.** The panel is a glowing-cells surface (`data-surface="dark"`, section 7) with the cells in `--hover-orange` (`GlowLayer fill="fill-hover-orange"`), lighting only over bare sky: Utopian's blocks carry `data-tone="dark"`, the customer's plates and the label plates `data-surface="light"`, so none lights under them (the hardware has no plate: cells light around the renders and are hidden behind them) and the cursor takes the right tone over each.
  - The entrance runs bottom to top in about 0.75s; the hardware fades in 80ms after its block. Without JavaScript every part is shown; with reduced motion the parts are in place, the dashes still and there are no cells. Caption: `Works alongside your existing machines, SCADA and ERP. Nothing is replaced.`
- **03 Products** (`supplier-products`), a scroll film (founder, film round; `supplier/film/ProductFilm.tsx`, timeline in `lib/film.ts`). The label sits on its rule; 4rem below it the film runs full bleed, screen edge to screen edge, in a stage that sticks from the nav line to the foot of the screen while the page scrolls through it.
  - **The film.** The founder's frames, drawn on an opaque canvas (device pixels, at most 2x) with `object-fit: cover`. The source is one continuous shot with nine holds, where the camera rests: four on the factory floor (a car body under its carrier, the body turned in the carrier, a workshop gallery, an electronics line) and, after a hard cut, five in an office (the room, the desk close up, the desk from the side, after a second cut a team at night, an office tower's facade). The holds are source frame ranges in `content/site.ts` (`supplier.products.film.holds`), with a horizontal focus each (`focus`, interpolated through the moves) that keeps the subject in view where a narrow screen crops the sides. Only in landscape, though: wherever the screen is in portrait (`PORTRAIT_QUERY`, `(orientation: portrait)`; the two cuts crop equally on a square stage) the film draws the **portrait cut** (founder: "video frames phone"), the same scenes filmed for a phone but not frame for frame. Its holds (`film.portrait.holds`) are chosen from its own frames: the car body turned in its carrier comes first, then the car under its carrier, the gallery and the electronics line; in the office, the whole room, the desk group, the desk close up, the team at night and the tower. Its camera seldom fully rests, so a hold is the slowest stretch of a scene, starting on the first frame after a cut. Its timeline is built with the landscape holds as its shape (`makeTimeline(holds, pace, shape)` in `lib/film.ts`), so each span takes the landscape span's scroll whatever the portrait cut does in it: its whip from the electronics line to the room and its pass by the desk run inside the 16vh of the landscape cuts, and its hard cut from the desk group to the desk close up dissolves over the middle 16vh of a 40vh move. Both cuts land on every point at the same scroll (tested), so the copy, the nav's `#supplier-ai` and a rotated screen all agree. No focus: the portrait frame is about the stage's shape on a phone, and centred where a tablet crops it top and bottom.
  - **Scroll.** Each hold takes 40vh of scroll (the first and last 24vh: the film is already on screen as the stage pins and as it leaves), each camera move 40vh and each hard cut 16vh (`FILM_PACE` in `film/timeline.ts`): 600vh in all, plus one screen. The scroll position picks a frame along the source, the nearest one kept being drawn; frames are not blended, which would ghost the people who move, except across the two hard cuts, which dissolve. The copy changes as the camera lands on a hold, scrolling either way; through a move it keeps the point it had (`stopAt`).
  - **The copy** (founder, after review: "like the image", the reference being large white text set straight on a night scene; "the heading and body and a small number at end, no sub heading"; then "bring the text to a bit of side and corner and make the writeup less in width, maybe more in vertical length"). No card: white text on the film in the bottom-right corner, its foot 48px above the frame's bottom line (32px above the foot on phones) and its right edge on the content edge. Width: columns 9 to 12 from 1440px (425px at 1468), 8 to 12 from 1024 to 1439px, the right half from 768px, the content box on phones. In it (founder, third review: "slightly bigger and denser", "bold"): the product's line as the heading (`Utopian Edge keeps your plant moving.`, `Utopian AI does the paperwork.`), Archivo 700 at `clamp(1.75rem, 2.9vw, 3.125rem)`, line height 1.04, tracking -0.025em, balanced (two lines in the narrow column); 12px (16px from 768px) below it the point as one paragraph, Archivo 500, its name in 700 and run in, then what it does and the result, all white, at `clamp(1.0625rem, 1.65vw, 1.625rem)` (24px at 1468), line height 1.3, tracking -0.01em; then the number, `0N / 09` in `t-numeral` at weight 600, white. This overrides weight 500 for headings in this one place. The headings' two layers share one cell and the points' nine another, every layer set on its cell's foot, so each point ends in the corner; the heading is moved down onto the active point's top by a transform (measured by `ProductFilm`, re-measured on resize), gliding over `--t-fast` as the points change length, at once with reduced motion. The text changes by the active point, out up 12px and in rising 12px, over `--t-fast` (quicker than the engine's `--t-base`: measured at 1468x708, a running fade over the redrawing canvas dropped 2.5% of frames at `--t-base` and about 1% at `--t-fast`); a layer that has faded out is also `visibility: hidden`, so it is not painted. The Edge footnote is not in the film.
  - **The shade** (founder, third review: "add a blue gradient in the back to make them legible", with "increasing the font size and making them bold" doing "most of the job"; the second review's faint band along the foot, a fifth of the first shade, left the text at 2 to 5:1 on the bright frames). Night blue between the canvas and the copy (`.shade` in `film.module.css`): below 1024px a band up from the foot, `linear-gradient(to top, rgb(7 25 63 / 0.72) 0%, rgb(7 25 63 / 0.56) 45%, rgb(7 25 63 / 0) 72%)`; from 1024px an ellipse on the corner copy, `radial-gradient(ellipse 48% 90% at 84% 78%, rgb(7 25 63 / 0.66) 0%, rgb(7 25 63 / 0.54) 55%, rgb(7 25 63 / 0) 100%)`, so the left and top of each scene stay as filmed (the scene keeps about 68% of its brightness, against 67% under the first, heavier shade). Measured against the actual frames behind each text role at all nine holds, the lightest 5% of the pixels behind the heading, the point and the number give at the worst stop: 4.7, 5.9 and 5.2:1 at 1468x708; 5.6, 5.7 and 5.6 at 1920x1080; 4.8, 4.9 and 5.2 at 1024x768; 5.6, 6.0 and 7.6 at 768x1024; 5.2, 6.0 and 4.8 at 360x708 (the mean is 5.4:1 or more everywhere). At 1280x720 the heading and number measured 4.4 on that stricter test; the heading is large bold text.
  - **Loading.** Frames are fetched once the film is within 120% of the viewport, six at a time: each hold's still first, then the rest coarse to fine, so a fast scroll always finds a frame near the one it wants (the nearest loaded frame is drawn until it arrives). Each cut loads the smallest of its widths that covers the stage (`object-fit: cover`, in device pixels) to within 1.15 times, else its largest (`widthFor`): the landscape 960 or 1600 (1600 at 1468x708), the portrait 720 on a 360 or 375px phone and 1080 from about 390px and on tablets (section 8). Turning the screen to the other cut leaves the frames already fetched and goes on with the new cut's; the first frame beneath the canvas is a `<picture>` with the portrait cut's first frame for portrait screens. Until the canvas has drawn, the first frame shows as a lazy `<img>` beneath it. The OEM view fetches nothing.
  - **Reduced motion**: each point's still (the middle of its hold), switched by the scroll, with no camera moves.
  - **Accessibility.** The card and the canvas are `aria-hidden`; a visually hidden copy carries each product's kind, title (`h2`) and its points in order, so a screen reader reads the section once, whole.
  - **Where it does not run** (no JavaScript; screens under 30rem tall, a phone held landscape): the two columns as before (`Products.tsx`): Utopian Edge on the left, Utopian AI on the right from 1024px, stacked below; each title block with a hatched box, the kind line in Plex Mono 600 and the title as an `h2` at `--t-heading-size: clamp(1.375rem, 1.8vw, 1.75rem)`; each card a mono numeral, name (`t-title`), what it does (Small, muted) and `Result` with a blue square, the result in its own column from 1280px; the Edge column's fifth row holds its footnote. The top keeps `--section-pad-top`; the foot is 48px.
- **04 From enquiry to payment** (`supplier-flow`): heading `Every step, every document, handled.` With JavaScript, from 768px wide and 34rem tall, without reduced motion, a pinned stage (`flow/FlowStage.tsx`, `FLOW_STEP_VH = 30` of scroll per step; 40 before, founder: denser): the spine of all eleven steps on columns 1 to 6 (1 to 4 on tablet), its ink line scrubbed by `scaleY` so its tip reaches each node as that step becomes active; the active node blue with a check drawn by stroke, passed nodes ink with a check; a blue leader from the active step across the 50% line to the card's left edge, ending in a 5px square against it. The card (founder: "use the last image blue as BG") is an image frame on columns 7 to 12 (5 to 8), chamfered top-right (`--chamfer-m`), at least as tall as the spine, marked `data-surface="dark"`, with orange glowing cells over its ground and under its text (`GlowLayer fill="fill-hover-orange"`, founder, after review; section 7): the founder's grainy blue (`flow-glow`, a lazy `<Picture>` with empty alt, `object-fit: cover` at `35% 40%`, so its near-white corners are mostly cropped away and the dark band sits behind the text) under a flat `--blue-night` tint at 20% (no gradient), on a `--blue-night` base until it loads. On it, in white: the step number, name and three rows, `Document`, `Today` (muted) and `With Utopian AI`, or `With Utopian Edge` for 06 Production and 07 Final inspection (each step's `by` in `content/site.ts`; the heads are in `rows.by`), behind a white marker, on `--line-on-dark` rows under a 30% white rule. Only the text changes by active index (out up 12px, in rising 12px, `--t-base`); the ground stays. Measured against the actual pixels behind each text role over all eleven steps at 1468x708, 1920x1080, 1366x650, 1280x720, 1024x768 and 768x1024: white text 12:1 or better, muted text 7.5:1 or better, on the lightest pixel. Spine names are buttons that scroll to their step. On phones in portrait (below 768px wide and at least 36rem tall, with JavaScript, without reduced motion) the same stage, turned (`flow/FlowPhone.tsx`, founder, mobile fix round), sticks under the nav for `FLOW_PHONE_STEP_REM = 8.75` (140px) of scroll per step: a rail of all eleven steps in one row across the content box, a node under each number on a 1px line whose ink is scrubbed by `scaleX` so its tip reaches each node as that step becomes active, the active node blue with its check drawn and a blue leader dropping from it onto the card's top edge (on step 11, its cut corner), each node and number a 28 by 44px button that scrolls to its step; then the card, the same image, tint and orange cells (fine pointers only), as tall as the screen allows up to 34rem and never shorter than its tallest step, its ground cropped at `25% 50%` so the text sits on the dark band and the glow runs along the foot. The text changes as on the desktop (`flow/CardSteps.tsx`, the timing in `flow/timeline.ts`, both shared). The section is 2507px at 360x708 (3094 as a list). Measured against the actual pixels at 360x708 over all eleven steps, on the lightest pixel: white text 10.9:1 or better, muted text 6.8:1 or better (375x667, 390x844 and 412x915 within 0.4). Elsewhere (short screens such as a phone held landscape or a 320x568 phone, reduced motion, no JavaScript) a stacked list on white (`flow/FlowList.tsx`), with the same row heads, the same line drawn by scroll, its tip held at 50% of the screen, never retracting; reduced motion shows it complete; the image is not fetched there. Then, close under the stage or the list (32 / 40px from the last step), the closing line in `t-title` on a `--line-strong` hairline: `One record for every part, from enquiry to payment. Every decision makes the next one faster.` The top keeps `--section-pad-top`; the foot is 56 / 64 / 80px instead of `--section-pad` (founder: no empty band after step 11).
- **05 ROI calculator** (`supplier-roi`): section 6.15, the supplier agent set.
- **06 Integrations** (`supplier-integrations`): the same section and schematic as section 6.8, from the Supplier data (`supplierIntegrationGroups`, `supplierIntegrationLogos`, sheet 06): A Drawing and document formats (in), B Machines and controllers (both), C Cameras and sensors (in), D ERP and accounts (both), E Everyday tools (both); 32 systems and formats. The three protocols share one row, `OPC UA, Modbus, MTConnect`, so the wide drawing fits the frame at 1440x900. Group C's band has no partner on the right, so its trunk runs alone. Logos are reused from the OEM set only (13 rows); Fanuc, Mitsubishi, Haas, Allen-Bradley, the protocols, cameras and sensors are names only. The third point is `Start in days`: `Share one drawing and a purchase export, or put one Edge box on one machine. See results in the first week.` There is no `Read how it works` button (the detail page describes the OEM set). In the tablet and phone layouts, group titles longer than 24 characters wrap to two lines (all OEM titles are shorter, so their drawing is unchanged).
- **Footer**: the shared footer, labelled `07 / START`.

### 6.15 ROI calculator

Founder, supplier round. The same section in both views: `07 / ROI CALCULATOR` in the OEM view, before Integrations (its only content change), and `05` in the Supplier view, each with its own agent set. Heading `Pick the agents you need. See what they return.`; sub `Change any number to match your plant. All figures are annual estimates from your inputs, not guarantees.`

Founder, density round: "it has to be dense so that i cover it just in 2 scrolls ... why there are many assumptions we can keep everything a variable that can be adjusted". Every input of every agent is shown and editable inline; there is no assumptions toggle and no `Adjust` disclosure. From the section rule to the section's end it measures, at 1468x708, 1260px in the OEM view and 1387px in the Supplier view (2088 and 2327 before; remeasured in the currency round, 8px more than first noted at every size); 1258 and 1353 at 1920x1080; 1423 and 1607 at 1280x720.

- **One config** (`content/roiConfig.ts`, the founder's file): both sets (`supplier`, `oem`), each agent's group (Utopian AI or Utopian Edge), name, one-line job, inputs (label, optional hint, unit, default at the reference revenue, `scalesWithRevenue`; every input is shown, in the order listed, so each figure sits next to the inputs it works with) and formula (inputs in base units: rupees and fractions; returns rupees a year). Revenue ranges, defaults, chips and reference revenues live there too: Supplier ₹5 cr to ₹10,000 cr (founder, after review; ₹2,000 cr before), default and reference ₹100 cr, chips ₹25, 100 and 500 cr; OEM ₹100 cr to ₹50,000 cr, default and reference ₹2,000 cr, chips ₹500, 2,000 and 10,000 cr. The section's own strings are in `site.roi`. This is the one exception to "all copy in `content/site.ts`", at the founder's request. The exchange rates (`RATES`: ₹92 per US dollar, ₹0.58 per yen), each currency's units and formats (`CURRENCIES`) and the revenue ranges in USD and JPY (`revenueIn`) are there too.
- **The engine** (`lib/roi.ts`, pure): a scaling input shows `default × (revenue ÷ reference)`, counts rounded to whole numbers, minimum 1; percentages, rates and shares never scale. A hand-edited input stops following revenue and is marked with a 5px blue dot and a reset control (inline SVG); `Reset all` restores every input (the revenue stays). Overlap rules: with Edge Inspect selected, the Supplier Complaint agent's debit-note saving counts only complaints not caught on the line (`× (1 − caught)`), and the OEM Supplier quality agent's extra recovery applies only to the share not caught; the row says `adjusted for overlap` while it applies. Money is shown in Indian notation (`en-IN`), ₹ lakh below ₹1 crore and ₹ crore from there, one decimal.
- **Currency** (founder, currency round): a rectangular segmented toggle at the top right of the section, centred on the heading's first line from 1024px (in the empty quarter, so the section is no taller), on its own row under the sub-line below. Three segments, `₹ INR`, `$ USD`, `¥ JPY`, in the label style on 1px `--blue-signal` lines: the chosen one solid `--blue-signal` with white text, the others white with blue text; no chamfer; 36px tall, 44px on touch. A radio group like the view toggle: one tab stop, arrow keys move the choice, Home and End jump to the ends, the 2px focus ring 4px inside the segment (white on the blue one). With USD or JPY a muted `t-micro` note states the rate, `Converted at ₹92 = $1` or `Converted at ₹58 = ¥100` (beside the toggle below 1024px, wrapping to two lines on phones, so switching never shifts the page). The choice is shared by both views, remembered in localStorage (`ua-currency`; the URL is not used), INR by default; the server renders INR. Not shown without JavaScript.
  - The engine stays in rupees: revenue in ₹ crore and every input in its ₹ unit, so switching keeps every number and edit (₹2,000 crore shows as $217M). A visitor who arrives with USD or JPY chosen starts at that currency's default.
  - Money inputs: ₹ crore shows as $ million or ¥ million, ₹ lakh as $ thousand or ¥ thousand, rupees as dollars (to the cent) or whole yen; three significant figures, whole from 100. What is typed is stored back in the ₹ unit.
  - Values and totals: INR as before; USD in whole dollars under $1,000, then K, M and B, one decimal up to 99.9 and whole from 100 ($54.0K, $270K, $1.3M), rolling up at 1,000 ($1.0M, not $1,000K); JPY the same, in whole thousands below ¥1M. Spoken in words ("$1.3 million").
  - Revenue in ₹ crore, $ million or ¥ billion, with each view's range, default and chips given round in each currency (`revenueIn`): Supplier $0.5M to $1,000M, default $10M, chips $3M, $10M, $50M; ¥0.1B to ¥200B, default ¥2B, chips ¥500M, ¥2B, ¥10B. OEM $10M to $5,000M, default $200M, chips $50M, $200M, $1B; ¥2B to ¥1,000B, default ¥40B, chips ¥10B, ¥40B, ¥200B. Slider steps and arrow keys give round values in the shown currency.
- **Tests**: `npm test` (Node's own runner over `lib/**/*.test.ts`, no dependency): every formula at its defaults, revenue scaling, rounding, overrides and reset, both overlap rules on and off, totals and share of revenue, the lakh and crore formatter at its boundaries, and the six quick-pick totals below; the currencies: formats at their boundaries, field round trips, parsing, ranges, chips and slider rounding in each currency, the quick-pick totals in USD and JPY, and the booking link with its currency. Update the expected values when a default changes.
- **Layout**: the heading keeps `--section-pad-top` below the rule; the sub-line follows 8px under it (12px from 768px), the revenue 24px (32px) below that, the matrix 24px below the revenue, the totals bar 24px below the last row, and the section's bottom padding is reduced like Integrations' (56, 72 and 96px).
  - Revenue (`Your annual revenue`: a log-scale slider, drawn as a 6px bar, grey with the chosen part in `--blue-signal`, under a 16 by 32px signal-blue thumb (founder: the 1px track was "way too thin"), an editable ₹ crore field and the three chips; arrow keys step to the next round value, Page Up and Down take bigger steps, an out-of-range entry snaps to the limit). From 1024px one row: label, field, slider, chips, the slider's scale labels hanging under it (decades only from 1024 to 1279px and on phones; a mark within a tenth of the end loses its label, so 5,000 never runs into the flush-right 10,000). Below 1024px the field and chips share a row with the slider under them (stacked on phones).
  - The matrix, one row per agent under `Utopian AI` and `Utopian Edge` titles on an ink rule; `Reset all` sits on the first title's line. Each row: a square checkbox (44px target); the name (16px, weight 500) and its one-line job (Small, muted, at most two lines); every input as a small labelled field, a `t-micro` label (tracking 0.04em, hint in lower case, muted) over a 32px box with its unit inside (`₹` before, `cr`, `lakh`, `%`, `h`, `min` or `pts` after), 44px tall on coarse pointers; and the annual value (20px, tabular) with its tint swatch, right-aligned.
  - From 1440px (90rem) one line per agent: agent 24rem, inputs, value 8rem, with `Inputs` and `Annual value` column heads on the first title's line; rows about 93px, 107 where a label takes three lines. From 1024px the inputs sit on a grid of six equal tracks (seven for the Supplier Recovery agent), so fields line up from agent to agent; an agent with fewer inputs gives a spare track to each of its longest labels, at most two tracks per field.
  - 768 to 1439px: two tiers, the name with the job running on after it and the value on the right, then the inputs (four across below 1024px). On phones each agent is a card: checkbox and name, the job in 13px, the value, then the inputs two across.
  - An edited field has a signal-blue outline and, at its left end, the 5px blue dot and the reset control (`Reset {label} to follow revenue`, or `to its default` for an input that does not scale), so the right-aligned number never moves.
  - Unchecked rows are dimmed (name, labels, numbers and value in `--ink-muted`, field outlines faded to `--line`, the swatch hollow), so the visitor still sees what they are missing. All agents start selected.
- **Totals bar**, sticky at the foot of the section (from 768px it sits on the frame's bottom line; a white band appears under it only while it is stuck): the combined annual value, `≈ X% of your revenue`, a stacked bar of each selected agent's share in blue tints, the count of agents selected, `Ask us for pricing to see your payback period.`, and `Discuss these numbers`, which opens the Calendly in a new tab with the selection as query params (`agents`, `total` and `revenue` in ₹ crore whatever the currency, `view`, and `currency` when it is USD or JPY). No prices anywhere. Only the total is announced (`aria-live`). Values count up over 300ms, instantly with reduced motion. State lives in the component (the URL hash belongs to the view and section links).
- At the founder's quick-pick revenues, with every agent selected: Supplier ₹55.6 lakh, ₹2.2 crore and ₹10.9 crore (2.2% of revenue); OEM ₹3.3 crore, ₹13.1 crore and ₹65.6 crore (0.7%). In USD at their own chips: Supplier $66.2K, $219K, $1.1M; OEM $328K, $1.3M, $6.6M. In JPY: Supplier ¥11.0M, ¥43.6M, ¥218M; OEM ¥65.6M, ¥262M, ¥1.3B.

## 7. Cursor grid and glowing cells

Used in the hero and the footer only. One component, `CursorGrid.tsx`, mounted inside each.

**What the visitor sees.** Moving the pointer over the section, two fine lines appear at once, one vertical and one horizontal, each spanning the full section and crossing exactly at the pointer. Around the crossing, a patch of fine grid becomes faintly visible and fades out with distance.

**Specification**
- An absolutely positioned overlay filling the section, `pointer-events: none`, above the photographs and overlay, below the nameplate and text.
- Crosshair (founder's choice): on each axis, a pair of fine parallel 1px lines, 6px apart (3px either side of the pointer), white at 30% opacity, spanning the section. The pairs cross in a 7px square. Moved with `transform: translate3d()` only.
- Local grid: a layer with a 64px square grid drawn using two `repeating-linear-gradient`s, white at 14% opacity, aligned to the section's top-left corner. Masked with `radial-gradient(circle 240px at var(--mx) var(--my), #000 0%, transparent 100%)` so it shows only near the pointer.
- Intersection marker: a 7px hollow square, white, centred on the pointer, its edges exactly on the two line pairs.
- Appear: 120ms on pointer enter. Disappear: 300ms on pointer leave.
- Pointer position is read in a `pointermove` listener and written to CSS variables inside `requestAnimationFrame`. No React state updates per move.
- Optional, behind a `showCoordinates` prop, off by default: a mono readout such as `X 0412  Y 0288` offset 14px from the pointer.
- Disabled for coarse pointers and for reduced motion.

### Glowing cells on blue surfaces

Founder, fourth round: first "the glowing boxes effect" on the integration engine block, then "over any blue surface that it hovers above".

**What the visitor sees.** Moving the pointer over a blue surface, the small square cell under it lights in `--blue-signal` and the four beside it at 0.35, a small cross like the crosshair above; each holds for 80ms, then fades over 640ms (ease-out cubic), so a moving pointer leaves a short trail of boxes. At rest nothing shows. Fills only: no blur, no shadow.

**Surfaces** (each marked `data-tone="dark"` or `data-surface="dark"`):
- the Engine section's background (`SheetSection` with a dark tone), beneath everything on it;
- the Engine section's blueprint panel, over its linework (the pinned stage's blueprint layer and the stacked frame);
- the Machine vision inspection view, over the photograph's blue ground only (masked with the part's silhouette, so no cell lights over the hub);
- the Platform diagram's engine node, in both orientations;
- the integration schematic's engine block, wide and stacked (section 6.8), in `--hover-orange` in the Supplier view (founder, layers round: "in the supplier side, in this particular section the hover effect should be orange"; the OEM view and `/integrations` keep `--blue-signal`);
- the Supplier plant diagram's dithered sky (section 6.14), in `--hover-orange` rather than `--blue-signal` (founder: "a hover square effect but in orange"), over bare sky only: its blocks and plates carry their own tone or surface, so no cell lights under them;
- the Supplier timeline's card (section 6.14), also in `--hover-orange` (founder, after review: "add the orange square hover effect in these cards as well"), over the gradient and under the text. `GlowLayer` and `SvgGlowCells` take the fill as a `fill` prop (`GlowFill` in `glowCore.ts`), `fill-blue-signal` by default; this is its only other value, and `--hover-orange` (#ff5a1f, in `app/globals.css` and `@theme`) is used nowhere else than these Supplier surfaces (the plant sky, the timeline card and the integration engine block) and the Engine sky. It reads by hue on the pale clouds (1.3:1 in luminance against `#78aaeb`, 5.5:1 on night blue); it is a pointer effect, not text.
- the Engine stage's halftone sky (section 6.5), in `--hover-orange` like the plant sky, over bare sky only: the drawing frame is its own surface, so no cell lights under a drawing, and the section's blue cells stop at the sky's edge.

Not on: the hero and the footer (their cursor grid is the pointer effect there), the blue buttons (blue cells on a blue button would not show; a button's hover is its own), and the deployment tiles (founder: not wanted on those cards; they keep the white cursor only).

**Specification**
- One engine (`components/glow/glowCore.ts`) behind two mounts: `SvgGlowCells`, inside a drawing right after its blue fill and before its text, reading the pointer on the owning `<svg>`; and `GlowLayer`, an absolutely positioned SVG layer filling an HTML surface, placed where the cells belong in its stack (first child to sit beneath the content, after an image to sit over it).
- Cells are 14px on a 16px pitch, whole cells only, centred in the surface and one gap clear of its edges, clipped to its chamfer (moved one gap in) or by its own clip-path.
- A surface lights only while the pointer is over it as a surface: the nearest element marked with a tone or surface is the surface itself. So the Engine section takes no cells under its white drawing sheets (marked light), and the blueprint inside it lights alone. Moving off a surface resets the trail, so no segment is drawn across a white sheet.
- The pointer is handled at most once a frame and written straight to the DOM; a fast sweep is sampled every half cell so the trail has no gaps; a cell is relit only if the new value is brighter. Cells are SVG rects from a small pool, made as they light and reused when they fade (about 30 lit at normal speed). No React state per move.
- The fade animates `fill-opacity`, not `opacity`: traced side by side, `opacity` on each cell made layerisation and commits far heavier (spikes past 50ms), while `fill-opacity` kept every stage to a few milliseconds and looks the same on an unstroked rect. Sweeps over the Engine section at 1468x708 (DPR 1.25) hold a median frame of 16.7ms with the effect on and off.
- Only with a fine pointer and without reduced motion; nothing renders on the server or on touch, so the server markup is unchanged.

---

## 8. Images and placeholders

**As supplied (founder update).** Originals live in `assets-src/`; `scripts/build-images.mjs` writes everything served into `public/` and records it in `content/images.generated.json`.
- Hero films (founder, third round), built by `scripts/build-videos.mjs` (`npm run videos`) from the originals in `assets-src/video/` into `public/video/hero-01.mp4` to `hero-03.mp4`. Run by hand when a clip changes and commit the results, because the hosting build has no video encoder. It needs ffmpeg for remuxing and frame grabs (the `FFMPEG` environment variable, PATH, or a known local copy; any build works) and, for re-encoding, Windows' built-in H.264 encoder through `scripts/transcode-mf.ps1` (WinRT `MediaTranscoder`, nothing to install).
  - `hero-01` from `rocket_hero.mp4` and `hero-02` from `rocket_hero_final.mp4`: both are already 1080p H.264 at about 6.3 Mbps, so their video is kept bit for bit; only the audio track is dropped and the index moved to the front (`+faststart`) so they play while they stream. `hero-01` is cut at 4s (founder; the source is 7.43s, cut at the end, so the first frame and poster are unchanged). 3.0 and 5.1 MB.
  - `hero-03` from `factory_hero.mp4`, a 197 MB DCI 4K (4096x2160, 25 Mbps, 65.6s) original: re-encoded to 1920x1012 H.264 at 7 Mbps, 23.976 fps, trimmed to its first 5 seconds (founder; 16 before), 4.6 MB. It is one static shot in which only the steam moves; the full length would be about 57 MB of streaming. Set `duration: 0` in `build-videos.mjs` to keep it all. The 4K original is in `.gitignore` (over GitHub's 100 MB limit).
  - Posters: each clip's exact first frame is written to `assets-src/hero-video/hero-0N.jpg`, and `build-images.mjs` serves them as the `hero-01` to `hero-03` image sets (AVIF and JPEG at 1600 and their native 1920).
  - The photographs used before are kept, unused, in `assets-src/` (`Hero_new_*.jpg`) and `assets-src/previous/`.
- Supplier view films (founder, supplier round), also built by `scripts/build-videos.mjs` (`npm run videos -- supplier` builds only these) from `assets-src/video/supplier/supplier-hero-1.mp4` to `-3.mp4` (supplied as `Supplier side_Hero vid 1.mp4`, `Supplier side hero vid 2.mp4` and `Supplier side hero vid 3.mp4`) into `public/media/supplier/hero-1.mp4` to `hero-3.mp4`: container cranes at night (3240x2160 at 30 fps, cut to 6s, 1920x1280, 5.1 MB), a steel pour with sparks (4K 25 fps, cut to 7s from 22.9s, 6.1 MB) and a machine shop in low sun (4K 50 fps, kept whole at 6.4s, 1920x1080 at 25 fps, 5.6 MB), each re-encoded at 7 Mbps H.264 with no audio. Posters are `supplier-hero-01` to `-03`. The 4K originals (128 MB) are in `.gitignore`; the web versions are committed.
- Product renders (founder, supplier round): `assets-src/products/edge-box.png` (the Utopian Edge box, supplied as `Edge box.png`), `line-camera.png` (supplied as `Camera.png`) and `line-camera-2.png` (supplied as `Camera 2.png`; used in the plant diagram from the density round), 2000px transparent squares. `build-images.mjs` (`buildProducts`) trims each to the object with a 3% clear margin and writes WebP with alpha and a PNG fallback at 240 and 480px wide into `public/images/` (`utopian-edge-box`, `line-camera`, `line-camera-2`).
- Products film frames (founder, film round): 241 JPEGs at 1920x1080, supplied as `Video frames landscape.zip` (`ezgif-frame-001.jpg` to `-241.jpg`), copied to `assets-src/video/products/` (gitignored, 59 MB). `scripts/build-film.mjs` (`npm run film`, run by hand; outputs committed, since the hosting build has no source) keeps 127 of them: the source repeats every fifth frame, and those repeats go, as does any frame that differs from the last one kept by less than 2.5 (mean of a 96 by 54 greyscale thumbnail, 0 to 255), which thins the holds to a few frames while every frame of a camera move stays; the frame before each move or cut is always kept, so each hold ends exactly. Each kept frame is written as WebP (quality 62) at 960 and 1600px wide into `public/media/products/960/` and `/1600/` (4.1 and 7.1 MB in all), named by its source number, and the numbers are listed in `content/film.generated.json`. The portrait cut (founder, phone frames): 241 JPEGs at 1080x1920, supplied as `video frames phone.zip`, copied to `assets-src/video/products-portrait/` (gitignored, 51 MB), built by the same script with the same rules (`npm run film -- portrait` rebuilds it alone): 165 kept (its camera drifts through most holds, so fewer frames are thinned), at 720 and 1080px wide into `public/media/products/portrait/720/` and `/1080/` (6.8 and 10.7 MB in all, 42 and 66 KB a frame). The manifest lists each cut's folder, widths, aspect and kept frames.
- Backdrops (founder, density round), from `assets-src/backdrops/`, built by `build-images.mjs` (`buildBackdrops`) into `public/backdrops/`:
  - `plant-sky` (2400x900 and 1600x600) and `plant-sky-tall` (1080x1620 and 720x1080, phones), from `cloud-dither.png` (a 1024px dithered blue cloud the founder pasted). Stretching a dither blurs it, so the source gives only its tones: greyscale, blurred until its dots are gone, then dithered again at the output size with an 8x8 ordered (Bayer) matrix, 3px dots (2px at the smaller size), into five colours: `--blue-night`, `--blue-deep`, `--blue-signal`, `#78AAEB` and `#ECF3FA`. Lossless WebP with a palette PNG fallback, 12 to 18 KB each. `cloud-halftone.jpg` (`Clouds.jpg`, the lighter halftone the founder also pasted) is kept as an alternative, unused.
  - `flow-glow` (1600 and 1000px, AVIF and JPEG), from `flow-gradient.jpg` (the 563px grainy blue gradient the founder pasted): blurred to drop its grain, enlarged, and given new fine grain (fixed seed) at the output size.
  - `engine-sky` (900, 1200, 1800 and 2400px square; founder, Engine round), from `engine-cloud.png` (a 3000px halftone cloud the founder pasted; an enlarged web image whose dots are soft): blurred at its own size until its dots are gone, sampled 150 times across, and set again as a hard-edged clustered-dot halftone (round dots on a square grid) at the output size, the pitch a whole number of pixels (6, 8, 12, 16). Three colours: where the source is sky, `--blue-night` with pale blue (#78AAEB) dots; where it is cloud, blue-white (#ECF3FA) with `--blue-night` dots, so the clouds stay white and grey and their shadows are the site's night blue rather than black. Lossless WebP (17 to 80 KB) with a palette PNG fallback. Served smooth (the browser only scales it down). Phones draw it at 600 CSS px, so they fetch the 1200 (or the 1800 at 3x); no phone-specific output is needed.
- Drawings: `drawing-01` flange assembly (2500px), `drawing-02` two-speed transmission design layout, `drawing-03` turned part in stainless steel, `drawing-04` flange coupling with bill of materials, `drawing-05` and `drawing-06` the two sheets of an excavator bucket assembly. Served as WebP, never upscaled. `blueprint` is generated from `drawing-02`. The bucket drawing was supplied as one file with both sheets stacked (`assets-src/Engineering drawing_5_bucket.jpg`, 735x1045, supplied as `Engineering_drwaing_JCB_claw.jpg`); `build-images.mjs` crops it with `sharp.extract`: `drawing-05` `{ left 0, top 0, width 735, height 520 }`, `drawing-06` `{ left 0, top 524, width 735, height 521 }`, both about A3 proportion. `drawing-03` is no longer shown in the engine, nor (from the vision round) in the Machine vision view.
- Footer: `footer-01`, Blueprint to metal, used as a background. Built like the hero: widths the source can fill from 1600, 2400 and 3200, and a source smaller than all of them (the 736px portrait) upscaled in one lanczos step to both 1600 and 2400, so a dense or wide screen takes the 2400 and the browser only scales down; sharpening tuned to the stretch; AVIF quality 74 and JPEG quality 88, both 4:4:4. A 1468px laptop at 125% now loads the 2400. The same source also gives the link-preview image (section 6.12).
- Engine panel 07 icons (founder, motion round): `icon-database` and `icon-monitor` from `assets-src/Icon_database.png` and `Icon_monitor.png` (2750px, a white icon on a blue-to-black gradient). `build-images.mjs` (`buildIcons`) keeps only the white: alpha from each pixel's darkest channel, ramped from 140 to 200 (the gradient never passes 136 there, even in its light corners), colour pure white, cropped to the icon with a 2% margin, lossless WebP at 256 and 512px into `public/icons/`.
- Favicon (founder): the radial logo, `assets-src/Logo.png` (2750px, supplied as `favcon.png`, its white field on a black canvas). `build-images.mjs` (`buildFavicon`) trims the canvas and the white margin, sets the ring on a white square with a 4% margin, and writes `app/icon1.png` (192), `app/icon2.png` (32, listed last for browsers that take the last icon) and `app/apple-icon.png` (180), which Next links with their sizes and a content hash. Generated, so gitignored; the old `app/icon.svg` is removed. At 32px and below the 72 rays merge into a grey ring.
- Integration logos (founder, logo round): sources in `assets-src/logos/`, fetched from the web: Simple Icons' single-colour marks where it has the brand (SAP, Oracle, Dassault Systemes for SOLIDWORKS, Autodesk, Siemens, Dynamics 365, Excel, SharePoint, Google Drive, Outlook, WhatsApp), else the logo file on Wikimedia Commons (PTC, Epicor, Infor, Thomson Reuters, Tally) or English Wikipedia (Coupa, Jaggaer). `infor.svg` had its millimetre size replaced by 76px so it renders. `build-images.mjs` (`buildLogos`) turns each to ink by its distance from white, trims it, keeps only the symbol where `keep` says so, sets it to its display height and packs all 18 into one sprite (`public/logos/logos-<hash>.webp`), recorded under `logos` in the manifest; `logoMark()` in `lib/images.ts` reads it.
- Machine vision (founder, vision round): `vision-hub` from `assets-src/vision/hub.png` (2250px square, the founder's photograph), built by `buildVision` at 640, 960, 1280 and 1800px in AVIF (quality 62, 4:4:4; 12 to 45 KB) and JPEG (26 to 108 KB), never upscaled, into `public/vision/` (generated, gitignored). Before resizing, the brand mark printed on the hub's body is retouched out: its band is repainted from the clean body 150px along the axis, feathered at the seams (`patch` in the script); the original is untouched. `drawing-03` is no longer shown anywhere.
- Backer wordmark (founder, layers round): `backer-ef` from `assets-src/backers/ef-logo.png` (supplied as `EF logo.png`, 1200x400, the wordmark in purple on two lines on a pale ground; the founder's reference shows it on one line in a band). `build-images.mjs` (`buildBacker`) cuts the letters out of the ground (alpha from the green channel), sets FIRST after ENTREPRENEURS at a word space of a quarter of the cap height, and writes white letters on transparency, lossless WebP and PNG at 320 and 640px wide into `public/backers/` (generated, and committed), 3 to 9 KB. The band is drawn in CSS, so its colour stays a token.
- Deployment tiles: `deployment-01` to `deployment-03` from `assets-src/Deploy_on-prem.png`, `Deploy_cloud.png` and `Deploy_whatsapp.png` (2000px square, supplied as `On prem.png`, `inference cloud.png`, `WA.png`), square centre crops at 320, 640 and 960px in AVIF and JPEG, never upscaled, served from `public/deployment/` (cleared on each run).
- The generated-placeholder instructions below are kept for reference only; no placeholder SVGs are used.

**Hero photographs** go in `public/hero/` as `hero-01` to `hero-05`. The founder has supplied five reference photographs for the mood: a generator stator interior, an offshore platform underside, a chemical works at dusk, rocket engine nozzles in black and white, and a factory hall with a polished pipe structure. Suggested order: stator first (the most geometric), then offshore, chemical works, engines, hall.

- For each, set `objectPosition` in `content/site.ts`.
- Add a small build script using `sharp` that outputs each hero image at 1600, 2400 and 3200px wide in AVIF and JPEG, and serve them with `<picture>` and `srcset`.
- The supplied files are reference size (under 1000px). They are acceptable for building and reviewing version 1. They are not final assets. See section 12.

**Drawing placeholders** are generated, not downloaded. Create SVG files in `public/placeholders/`:
- `drawing-01.svg` to `drawing-06.svg`: a white A3-proportion sheet with a border, a title block bottom-right, a plausible orthographic part (plate, flange, bracket, shaft, housing, gear blank), dimension lines with arrowheads and numbers, a few tolerance and note lines. Black linework, 1px. The title block contains the word `PLACEHOLDER`.
- `drawing-messy.svg`: one of the above rotated 1.5 degrees on a slightly grey sheet, with a round stamp, a rectangular revision stamp, hand-drawn style red circles and scribbled note lines, and light speckle.
- `blueprint.svg`: a larger assembly drawn in white lines on `--blue-deep`.

Every image path is referenced from `content/site.ts`, so real drawings replace placeholders without touching components.

---

## 9. Responsive behaviour

| Element | 1024px and up | 768 to 1023px | Below 768px |
|---|---|---|---|
| Sheet border | all four sides, zone ticks | all four sides, no ticks | left and right only |
| Nav | links and button from 1280px; button and menu below | button and menu | menu panel |
| Hero nameplate | bottom-left | bottom-left | frame line to frame line, 32px above the bottom, name on one line |
| Hero films | fill the hero | fill the hero | from the nav line to the middle of the nameplate |
| Footer photograph | right 80%, left edge dissolving | right 80%, left edge dissolving | full bleed |
| How it works | 5 columns | 2 columns | compact list, vertical flow line |
| Engine | pinned, two panes, frame on the halftone sky | pinned, two panes, frame on the sky (a band round it in portrait) | stacked units, no pin, each frame on a full-bleed plate of the sky |
| Machine vision | text and view side by side | stacked | stacked, readout under the part |
| Deployment | 3 columns | 3 columns | 72px square beside title, stacked |
| Integrations | text beside the schematic from 1440px, text above it below | text above, schematic in two columns | stacked, schematic in one column |
| Integrations page | sticky index beside the text | index as a list at the top | index as a list, tables as blocks |
| Platform diagram | full width | vertical, stopping at the 75% line | vertical, full content width |
| Supplier timeline | pinned: spine beside the card | pinned: spine beside the card | pinned: rail over the card; the list under 36rem tall |
| Supplier Products | scroll film, copy bottom-right on columns 9 to 12 (8 to 12 below 1440px) | scroll film, copy in the right half (portrait cut when held upright) | scroll film (portrait cut), copy across the content box; the two columns on screens under 30rem tall |
| Cursor grid | on | on with fine pointer | off |

Check at 1920, 1440, 1280, 1024, 768 and 390px wide.

---

## 10. Accessibility and performance

- Semantic landmarks: `header`, `main`, `section` with `aria-labelledby`, `footer`. One `h1` (the hero headline). Section headings are `h2`.
- Text contrast at least 4.5:1 everywhere, including the nameplate over every hero image.
- All interactive elements reachable by keyboard with a visible 2px `--blue-signal` focus outline (white on dark).
- The hero films are decorative (`aria-hidden`); the first clip's poster has a short descriptive `alt`.
- The engine's pinned stage must remain readable with JavaScript disabled: panels render stacked by default and the pin is an enhancement.
- Targets on a mid-range laptop: Lighthouse performance 90 or higher, LCP under 2.5s, no layout shift, 60 frames per second during the hero dissolve and the engine scroll.
- Fonts: `display: swap`, subset to Latin.

---

## 11. Definition of done for version 1

- All ten sections and the `/integrations` page built with the copy in this file, read from `content/site.ts`.
- Architecture exploded-layer scroll working: planes separate on scroll, each layer draws in when active, stacked fallback on mobile and without JavaScript.
- Hero films (in order, dissolving, looped), nameplate entrance and cursor grid working as specified.
- Engine pinned scroll working with all eight panels, the 01 to 02 shared transition, and the annotation animation.
- Platform diagram animated and horizontal on every screen size.
- Footer with reserved visual slot and cursor grid.
- Reduced-motion and touch behaviour verified.
- No console errors, no layout shift, static export builds cleanly.
- No item in the hard rules (section 2) is violated.

---

## 11a. Implementation decisions (version 1)

Where the build departs from the wording above, this list is the source of truth.

**Navigation.** From 768 to 1279px the nav shows the wordmark, the `Book a demo` button and the menu button; the seven links appear from 1280px, 32px apart with 40px before the button. Seven links did not fit at 1024: with 24px gaps nothing was left after the wordmark, and with 16px gaps only 32px (40px is reached at about 1032px), so the breakpoint moved from 1024 to 1280 when Integrations was added. Measured clearance after the wordmark: 144px at 1280, 230 at 1366, 332 at 1468, 784 at 1920; with Products added (supplier round) and the gaps at 24px below 1440, 95px at 1280 and 227 at 1468 in the OEM view, 254 and 402 in the Supplier view. The menu panel serves everything below 1280px (seven 64px rows; it fits 360x708 without scrolling and scrolls 23px at 375x667). Without JavaScript the nav is solid white; the transparent state over the hero applies only when JavaScript runs.

**Hero.**
- The films are sequenced by watching the playhead once a frame (requestAnimationFrame), not by timers, so a slow network only delays a dissolve, never cuts a clip short. Focal points (they only matter on phones, where the film is cropped at the sides): the rocket clip sits at `30% 50%`, so the nozzle stays at the left of the crop with the flame's shock diamonds running across it; the race clip is centred (`50% 50%`), because its cuts and pans move the action around the frame; the factory clip sits at `40% 60%` on the chimneys.
- Below 768px the nameplate runs from frame line to frame line (16px), like a title block drawn on the border, 32px above the bottom (there is no bottom frame line on phones). Padding is 28px top and bottom and one gutter at the sides, so its text sits on the same 32px content edge as the page below. The headline is sized from the column, `min(2rem, (100vw - 2 × content-x) / 9.2)` (32px from 360 up), three balanced lines at 360 and two from about 400; the tagline above it is balanced too, so it never leaves a single word on its second line. The films play on touch too (reduced motion and data saver stop them); the cursor grid is off.

**Cursor grid.** The radial mask sits on a 480px window that follows the pointer, with the grid offset back inside it, so every move is a transform and the mask never repaints.

**Architecture (6.3).**
- The sheet is one track (`LayersSection.tsx`, `padded={false}` and `ownLabel` on `SheetSection`, so the sheet draws its own label) holding the label, the only `h2` and the pinned stage; the stacked layout follows it. The sticky sheet runs from the nav line (`top: --nav-h`, height `100svh` minus the nav) to the bottom frame line, and scroll progress runs from `start 72px` to `end end`. The arrangements live in `components/layers/LayersSheet.module.css` (pinned rules gated on `html[data-js]`); `components/layers/stage.ts` holds `LAYERS_STAGE_VH` and the media queries.
- Arrangements (founder, Architecture round): wide (1024px and up, landscape): headline row, drawing on columns 1 to 7, text and readout on 8 to 12. Stack (768px and up, portrait): headline, drawing and text in one column. The gaps above and below the headline shrink with the screen's height through CSS clamps. Drawing sizes: 720 by 439px at 1468x708, 599 by 365 at 1366x650, 653 by 398 at 1280x720, 746 by 455 at 1440x900, about 1026 wide at 1920x1080, 522 by 318 at 1024x768, 404 by 246 at 768x1024.
- Measured fallbacks, the first that fits is kept: the readout shown (only if the drawing keeps at least 380px), the readout set aside (visually hidden, kept for screen readers), dense text (body in Small, tighter spacing), wider text, compact. Without the intro (layers round), 1468x708, 1536x730, 1820x740 and 1280x720 keep the full body size with the readout set aside; 1366x650 and 1024x768 use dense text; 1920x1080 shows the readout under the text column. While it measures, the grid carries `data-fitting`, which suspends transitions (otherwise the global reduced-motion rule's 0.01ms transition left stale sizes and the fit flipped back and forth); it re-runs when the grid or the text resize and when fonts load.
- Geometry (`geometry.ts`): projection K 0.4, separation from `SEP_MIN` 14 to `SEP_MAX` 68, `SLAB` 6, `LIFT` 6, outcome terminals at v 0.12 to 0.6 so their labels clear `03 AGENTS`.
- The readout flows into one, two or three groups (one below 34rem, two from 34rem, three from 52.5rem: 5, 5 and 4 rows) with fixed columns (REF 2rem, FEATURE 7.5rem, VALUE the rest), built as an ARIA table so it reads row by row. In the pinned sheet its title sits in the gap above the heavy rule.
- The scroll hint sits at the drawing's bottom-right, under the plane labels, and only shows while the planes are stacked.
- The rail sits in the right margin outside the frame, keeps its buttons and `aria-current`, and a 6px tick slides along the border line. The current layer is picked up on load, so a reload part-way down starts on the right layer.
- The plane separation completes by 20% of the stage.
- The dot matrix is transposed (features as columns) because the projection squashes the depth axis.
- With reduced motion the planes start apart and there is no scroll hint.

**Section rhythm.** Every section's first block (heading, or the tag above it) starts exactly `--section-pad-top` below the rule, so the label-to-cap-line distance is the same everywhere: about 122px at 1440 to 1920, 118 at 1024, 95 at 768, 79 at 390. No section adds its own top padding (What we do included; its generous space stays below the statement). Headings come before content at 32/40/48px (`mt-8 md:mt-10 lg:mt-12`).

**How it works.** The five cells sit on a white band with a bottom rule, so the quarter construction lines do not cut through the text. The flow line, the cells, their separators and the bottom rule run on one timeline started by the first cell entering the viewport (not by the 1px line itself); the timing adapts to the column count (5, 2 or 1). Desktop cell starts: 0, 0.18, 0.34, 0.50 and 0.66s. The heading spans 8 columns.

**Engine (6.5).**
- Panels:
  - Panels 03 and 04 finish a pass that has started even if the panel is left, instead of freezing half drawn under the 0.4s cross-dissolve; panel 04 resets 1.1s after it is left, and a return within that time shows the finished state.
  - Panel 07's crop focuses on the section view (values in `content/site.ts`); its animation then pulls back to the whole sheet.
- Layout:
  - The numeral rail sits in the right margin outside the sheet border, like the zone marks.
  - Portrait tablets stack the visual and text inside the pinned stage.
  - Nothing above the section may set `overflow: hidden`, or the pin breaks.
  - The pinned stage starts 40px under the intro (`STAGE_PULL` in `EngineStage.tsx`), using part of its empty nav-height band, so the first panel sits closer to the intro (about 88px at 1468x708). The intro is `relative z-10` so it stays above that band and selectable.
  - At 1468x708 all eight panels fit between the nav and the bottom frame line with `t-heading` titles, and every panel's text shares one grid cell, so nothing wobbles between panels.

**Machine vision (6.6).** The wide frame is 600:440 (5:3 before the readout was added under the part) and the phone frame 360:324. Text in the view stays at 10px down to a 456px frame (wide layout) and a 286px frame (phone layout). The 1024 to 1279px heading-on-top variant applies only in that range. The section's tag takes the heading's usual position, `--section-pad-top` below the rule.

**Deployment.** On desktop the heading sits in the first quarter and the three options fill the other three, so the construction lines act as column dividers. The heading keeps the standard label distance; the squares drop by `0.2375 × --t-heading-size` (Archivo's cap offset at line-height 1.2) so their tops meet the heading's cap line.

**Platform diagram.**
- Layout:
  - Laid out in real pixels from the measured width, so text and strokes never scale.
  - The input and output buses sit on the 25% and 75% construction lines, with the engine centred on 50%.
  - The height grows up to 1.25 times on very wide screens.
  - Inputs and outcomes share one pitch (node height plus gap, both kept even so the trunk lands on a whole pixel). The taller stack sets the engine's height; the trunk runs through the engine's centre and both stacks are centred on it. With six inputs and five outcomes the taps interleave at half a pitch: the trunk leaves the input bus midway between inputs 3 and 4 and runs straight into the middle outcome.
  - Diagram height: 500px at the default scale, 614px at 1.25 (1920 wide). At 880 to 912px wide, the three longest labels wrap to two lines inside their nodes.
  - Inputs and outcomes reveal at a 40ms stagger inside the same timeline as before; the delivery-strip hairline grows from the left (`originX: 0`, since Motion ignores a CSS transform-origin on SVG).
- Labels:
  - The engine's four verbs are numbered 01 to 04.
  - The delivery strip places each item on a quarter line with a small blue marker.
- The return line runs from the outcomes, along the bottom, into the input bus.
- Both orientations are server-rendered and swapped at 1024px (`lg`) with `HydrateWhen`; only the visible one is hydrated. Their style, timeline and state are shared (`useDiagram()`, `DiagramShell`). The vertical drawing is laid out in real pixels with a fixed height (920px), so its server markup, laid out for a 360px phone, never shifts the page. Vertical geometry: spine at x 12, nodes from x 28, return lane 12px inside the drawing's right edge, nodes 36px high with an 8px gap, engine 160px with its verbs in the bottom 72px, mono labels 12px.

**Footer.**
- The wordmark is sized `min(11rem, 10cqw)` of the content box with a slight optical pull, replacing `clamp(3rem, 11vw, 11rem)`, which overflowed. It fits one line from 390 to 1920px.
- From 768px the small print is a title block on an 18px line pitch, so its rows line up: contacts (email, phone, WhatsApp in white) with the © line under them; the India office (white mono label over muted address lines); and the eight section links. From 1280px one row: contacts and India in the first two quarters, the links four across over the last two. 1024 to 1279px: contacts, India and the links (two across) in four columns each, one row. Tablet: contacts and India, then the links four across beneath. On phones the contact lines sit under the button (email, then phone and WhatsApp), and India and © follow the wordmark on a 16.8px pitch; the section links are left to the menu so the whole footer fits a 708px phone.

**What we do.** The statement itself is the section's `h2`; each line rises over 1.2 seconds.

**Performance.** Only the layout shown at the current width is hydrated (`HydrateWhen` keeps the other's server markup and renders it live if the breakpoint is crossed); Motion runs as `LazyMotion` with `domAnimation` and `m.*` elements only (strict, no layout or drag); the reveal safety net is one attribute set 3s after the first frame by the head script, not an animation per element; the platform diagram's static server markup is replaced without being hydrated first; the cursor grid and the statement read layout only after the browser's own layout, never during hydration.

## 12. Open items for the founder

Do not block version 1 on these. Use the placeholders shown.

1. Closed: contact email, phone, WhatsApp and both office addresses supplied and in the footer (section 6.10). Optional: wording for a screen-reader hint that the WhatsApp link opens in a new tab.
2. Confirm the inference cloud statement in section 6.7: encryption, access control and audit logging must each be true of the running system before launch. Do not add certification names unless they are held.
3. Hero films: confirm the rights to all three clips for commercial use. `hero-02` (supplied as `rocket_hero_final.mp4`) is motor-racing footage showing third-party brands (Pirelli trackside boards, a Ferrari car); race footage is usually owned by the series or the broadcaster, so it needs a licence or a replacement before launch. The rocket clip is cut to 4 seconds and the factory clip to 5 (founder).
4. Real engineering drawings to replace the placeholders, cleared for public display (no customer names or part numbers visible).
5. The footer photograph in high resolution: a landscape source at least 2400px wide, ideally 3200px. The supplied 736px portrait is upscaled about 2.6 times at 1920 wide and looks soft, and only a horizontal band of it shows on desktop.
6. Final choice of tagline from the three options in section 6.1.
7. Logo or wordmark, if one exists beyond the typeset name.
8. Domain and hosting. When a custom domain is set up, set the `SITE_URL` environment variable to it (for example `https://utopianautonomy.com`) in the hosting settings so link previews point at it; until then they use the Vercel production URL.
9. Review the Architecture section copy (section 6.3, `layers` in `content/site.ts`). It was written to the founder's brief. In particular the line "Protected margin and more revenue from the same team" is an outcome claim and needs the founder's sign-off. The phone readout's choice of 7 rows and its note (`7 OF 14 VALUES READ FROM THIS SHEET`) are part of that copy.
10. The supplied drawings carry third-party names and marks: `drawing-01` (a designer's name and an engineering firm's logo), `drawing-02` (a college name), `drawing-03` (a manufacturing marketplace's sample file name). Clear them for public display or replace them before launch.
11. Closed: the turbine photograph with a photographer's watermark is no longer shown (the hero is now films).
12. Closed: the night-skyline photograph with a third-party brand on a building is no longer shown (the hero is now films).
13. The supplied flange coupling drawing (`assets-src/Eng drawing_1.webp`, served as `drawing-04`) is cropped in the source just below its title block. Supply the full sheet if available.
14. Review the Machine vision copy (section 6.6, `vision` in `content/site.ts`), written to the founder's one-line brief: the heading, body and specs (the four capabilities were removed in the mobile fix round). Each claim must be true of the system being offered. The inspection view now shows the hub photograph: review its part line `Hub / Machined` and the check names (Disc spline, Spoke flange, Overall length, Surface); item 10 no longer applies to it.
15. The excavator bucket drawing (`drawing-05`, `drawing-06`) carries Russian text and stamps, and its title block names "PC400LC", a third-party excavator model; the supplied file name also said JCB. Clear it for public display or replace it before launch.
16. Approve the link-preview line (section 6.12): `The industrial world is learning to think for itself.` Two alternates are kept beside it in `content/site.ts`.
17. The WhatsApp tile (`deployment-03`) shows the WhatsApp glyph, a Meta trademark, recoloured; Meta's brand guidelines restrict altering it. The tile also appears to come from a stock site (a Pngtree WhatsApp file sat beside it in Downloads), whose licence may require attribution or a paid plan for commercial use. Confirm both before launch, or swap in an original speech-bubble icon.
18. Integrations: every system and format in section 6.8 is a claim that it works today. Remove any that cannot be shown working in a demo, and add it back when it can (one edit in `content/site.ts`; the drawing and the count follow).
19. Integrations: the home section now promises `Start in days` ("Ask your first question the same week"), while the `/integrations` page still says "Running from the first day" and "The engine can read the first drawing before the second system is connected". Choose one promise and align the page (not changed in the copy round, which named only the home section). Keep it only if a new customer can reach a first result in that time without help from the Utopian team.
20. Integrations: confirm each product name against the vendor's current naming, and keep the trademark note at the foot of `/integrations` (it now covers logos too: "names and logos are trademarks of their respective owners").
23. Integration logos (logo round): most vendors allow their logo to be shown only by partners or under their brand guidelines, and a logo implies more of a relationship than a name. Confirm the site may show each of the 18 marks, or remove the ones it may not (one line each in `integrationLogos`). The marks were taken from Simple Icons, Wikimedia Commons and Wikipedia, which document the logos but do not license their use.
21. Integrations page copy: "Nothing is posted without approval" (drafts approved by a named person, every change logged) and "Your data stays where you decide" describe the running system; confirm both (item 2 applies to the inference cloud).
22. Copy round claims to confirm: `Search millions of parts in seconds` (Engine panel 04) and `Find any part, drawing or price in seconds` (the headline) state speed and scale; the footer offers `a two-week pilot on one part family`. Each must be true of the running system and the offer before launch.
24. Supplier view (supplier round): confirm the rights to the three Supplier films for commercial use. The first shows MAERSK branding on containers; like the race footage (item 3), a third-party brand in a hero film needs clearance or a replacement.
25. Supplier view claims, all the founder's copy, to be true before launch: the headline `Ship zero rejects`; the Edge's `holds the machine` in milliseconds, `works without internet` and `including machines with no network today`; the Quality documents agent's PPAP files and `no wrong-revision parts`; the Purchase and material agent's GST tracking; `See results in the first week`; and the 32 systems and formats in the Supplier schematic (item 18 applies: remove any that cannot be shown working).
26. The product renders (`edge-box.png`, `line-camera.png`, and from the density round `line-camera-2.png`): confirm they show Utopian's own hardware, or are licensed renders. The line camera has a blue band that reads as a particular vendor's camera.
27. ROI calculator (section 6.15): the defaults are the founder's worked examples. Review the one-line job descriptions written for the OEM agents, and decide whether the calculator should state the reference revenue its defaults assume.
28. Backdrops (density round): the dithered cloud and the blue gradient were pasted by the founder and look like images found online (736 and 563px, the sizes of saved web images). The sky is re-dithered from the cloud's tones, but it is still derived from that photograph. Confirm both may be used, or supply originals (a sky photograph of our own would do; the pipeline re-dithers any source).
29. Products film (film round): confirm the rights to the frames for commercial use. The factory half appears to be filmed in a carmaker's own glass-walled plant, with one of its cars on the carrier (a third-party brand, as items 3 and 24); the office half's source is not known (the frames were exported with an online tool, ezgif). Supply the licence or the original footage, or a replacement. The portrait cut (`video frames phone.zip`) comes from the same footage and needs the same clearance.
30. Closed: the Products film's text contrast. The second review's faint shade left the text under 4.5:1 on the bright frames; the third review set it bold and larger over a lighter legibility gradient, and the text measures 4.5:1 or better again against the lightest pixels behind it, but for the heading and number at 1280x720 at 4.4:1 (section 6.14).
31. The Engine sky (Engine round): the halftone cloud the founder pasted (`engine-cloud.png`) looks like an image found online, enlarged from a small web image. The sky is re-halftoned from its tones, but is still derived from that picture. Confirm it may be used, or supply an original (any sky photograph works; the pipeline re-halftones it), as for item 28.
32. ROI calculator currencies (currency round): confirm the exchange rates in `content/roiConfig.ts` (`RATES`: ₹92 per US dollar and ₹0.58 per yen, set in December 2026; the latest dated figures found were about ₹96.5 per dollar in July 2026 and ₹0.578 per yen on 4 December 2026) before launch, and decide how often they are updated. The figures are conversions of the rupee estimates, not separate market estimates; the round USD and JPY revenue chips ($10M is ₹92 crore) give slightly different totals from a straight conversion of the INR chips.
33. Machine vision photograph (vision round): confirm the rights to the hub photograph for commercial use; its source is not known. The part is a third-party branded product: the hub carried a Shimano trademark ("XTR"), now retouched out of the served image (founder: "hide the logo"), but the part's design is still recognisable. Supply a licence, or a photograph of a part of our own.
34. The hero's backer tag (layers round): confirm `Backed by Entrepreneurs First` is accurate and that Entrepreneurs First agrees to its wordmark being shown. The wordmark is shown recoloured (white on the site's signal blue rather than its purple) and reset from two lines onto one; most brand guidelines forbid recolouring or rearranging a logo, so check EF's guidelines or ask them for an approved single-colour or reversed version, and swap it in (`assets-src/backers/ef-logo.png`; the pipeline recolours any wordmark on a light ground).
