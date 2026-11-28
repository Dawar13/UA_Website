# Utopian Autonomy website: build steps for Claude Code

How to take `CLAUDE.md` to a finished first version. Each step has a prompt to paste and a checklist to review before moving on.

## How to run this so the result is good

1. **One step per sitting, one commit per step.** Do not ask for the whole site in one prompt. The quality comes from reviewing each piece in the browser before the next one is built on it.
2. **Review in the browser at full size, not in the diff.** Keep `npm run dev` open at 1440px wide, and check 390px before closing each step.
3. **Give feedback in numbers, not adjectives.** "Grid lines too strong, take `--line` from 0.10 to 0.06" works. "Make it cleaner" does not.
4. **Foundation before motion.** Steps 1 to 3 build everything static. Animation is added only on top of a layout you have already approved.
5. **If you change something by hand, say so.** Tell Claude Code "the current code is the source of truth for X" and have it update `CLAUDE.md` in the same commit. Otherwise the next step will quietly undo your change.
6. **Let it look at its own work.** If your Claude Code setup has a browser or screenshot tool, ask for screenshots at each checkpoint and have it compare them against the spec before you review.

---

## Step 0. Set up

1. Create an empty folder `utopian-autonomy-site` and run `git init`.
2. Put `CLAUDE.md` in the root of that folder.
3. Create `public/hero/` and drop in the five hero photographs, named `hero-01.jpg` to `hero-05.jpg` in the order given in section 8 of `CLAUDE.md`.
4. Start Claude Code in the folder.

**Prompt**

```
Read CLAUDE.md completely. Do not write any code yet.
Tell me: (1) the seven sections and what each must achieve, (2) the hard rules
in your own words, (3) anything in the file that is ambiguous or that you think
will be technically difficult, and (4) your build order.
Wait for my confirmation.
```

**Check:** its summary matches what you want. Resolve anything it flags as ambiguous now.

---

## Step 1. Foundation: tokens, grid, frame, navigation

**Prompt**

```
Build the foundation only, following CLAUDE.md sections 3, 5 and 6.0.

- Scaffold Next.js (App Router, TypeScript, Tailwind, static export).
- Define every design token from section 5 as CSS variables and map them in Tailwind.
- Load Archivo and IBM Plex Mono with next/font.
- Create content/site.ts containing all copy from section 6, typed.
- Build Frame (sheet border and zone ticks), Nav, SectionLabel, Chamfer and the
  button styles.
- Create the seven sections as empty shells with the correct background colour,
  padding, section label, construction lines and plus marks, and a heading only.

No animation, no hero images, no section content yet.
Then give me a short list of what you built and anything you deviated from.
```

**Check**
- The page already looks like a drawing sheet: border, ticks, hairlines, plus marks.
- Lines are 1px and quiet. If you notice the grid before the text, it is too strong.
- The frame reads correctly over white and over both blues.
- Nav changes from transparent to white after the hero shell.
- Chamfer is on the top-right corner of the button, and nowhere has rounded corners.

Commit.

---

## Step 2. Hero

**Prompt**

```
Build the hero following CLAUDE.md sections 6.1, 7 and 8.

1. Add the sharp build script that outputs hero images at 1600, 2400 and 3200px
   in AVIF and JPEG, and serve them with <picture>.
2. HeroSlideshow with the hold, dissolve and drift exactly as specified, with
   HERO_HOLD_MS and HERO_FADE_MS as named constants.
3. The legibility overlay.
4. Nameplate with the chamfer and the fast entrance.
5. CursorGrid as a reusable component, mounted in the hero.

Set a sensible objectPosition for each image and tell me which ones crop badly
in landscape.
```

**Check**
- The dissolve feels like one image developing out of another, not a slide change.
- Watch four full cycles. If it feels restless, raise `HERO_HOLD_MS` to 4000 and compare. Decide by eye.
- White text on the nameplate is readable over every image.
- The crosshair appears instantly, crosses exactly at the pointer, and the local grid fades with distance. No lag when moving fast.
- Nameplate entrance is quick enough that you almost do not notice it as an animation.
- Open the Performance panel during a dissolve: no dropped frames. If there are, have it remove the blur.

Commit.

---

## Step 3. What we do, How it works

**Prompt**

```
Build sections 6.2 and 6.3 from CLAUDE.md, static first.
Draw the five step icons as inline SVG on a 32px grid, 1px strokes, in the same
geometric language as the rest of the site. Show me the five icons side by side
before wiring them in.
Once I approve the static layout, add the reveals: line-by-line mask for the
statement, the drawing arrow rule and ordered cell reveal for the steps.
```

**Check**
- The statement in section 2 can be read in one breath and stands alone with space around it.
- The five cells align exactly to the construction lines.
- Icons look like they came from the same drawing set. Reject any that look like a generic icon pack.

Commit.

---

## Step 4. Drawing Intelligence Engine

The longest step. Do it in three passes and commit after each.

**4a. Placeholders and static stage**

```
Follow CLAUDE.md sections 6.4 and 8.

1. Generate the placeholder SVGs: drawing-01 to drawing-06, drawing-messy and
   blueprint, as described in section 8. Show them to me on a test page first.
2. Build the engine section: intro block, then the pinned stage with left visual
   pane, right text pane, the dividing hairline and the numeral rail.
3. Make scroll progress select the active panel. Plain cross-dissolve between
   all panels for now. All eight panels with their tags, titles and body.
4. Build the stacked mobile version with no pinning.
```

**Check:** scroll slowly and quickly, forwards and backwards. The stage never shows two texts at once, never gets stuck between panels, and unpins cleanly into the next section. Placeholder drawings look like real drawings at a glance.

**4b. The 01 to 02 transition**

```
Add the shared layout transition from panel 01 to 02 as specified: the single
drawing shrinks into the top-left cell of the 2 by 2 grid, the other three fade
in after it lands. It must reverse correctly on scroll up.
```

**Check:** the drawing visibly travels and lands; it does not fade and reappear.

**4c. The annotation animation**

```
Build AnnotationOverlay for panel 03 as specified: cursor travel, outline draw,
18% fill, six regions in the four highlight colours, regions as normalised
coordinates in content/site.ts. No text on the image. Replays on re-entry.
Add the reduced-motion version.
Place the six regions on real features of drawing-messy.svg: two dimensions,
one tolerance, the material note, the title block, the revision stamp.
```

**Check**
- The cursor moves like a hand, slightly curved, with small pauses. Not a robot, not a blur.
- Highlights sit tightly on real features of the drawing.
- Total run is around five seconds. Shorter feels rushed, longer loses the reader.

Commit.

---

## Step 5. Deployment and platform diagram

**Prompt**

```
Build sections 6.5 and 6.6 from CLAUDE.md.

Deployment: three blue chamfered squares with white line icons and the copy
beneath. Do not use the WhatsApp logo.

Platform diagram: inline SVG, three bands, orthogonal connectors, the dashed
return line and the delivery strip. Build it static first and show me. Then add
the draw-in sequence. On mobile it stays horizontal inside a snap scroller.
```

**Check**
- The diagram can be understood in five seconds without reading the heading.
- Every connector is horizontal or vertical. Spacing between nodes is even.
- The engine node is clearly the centre of gravity.
- It does not look like any other company's value-chain diagram.

Commit.

---

## Step 6. Footer

**Prompt**

```
Build the footer from CLAUDE.md section 6.7, with CursorGrid mounted in it and
the reserved visual slot. The large wordmark must fit on one line at every width
from 390 to 1920px without overflowing the frame.
```

**Check:** the closing line, button and email are the first things you see. The large wordmark sits at the bottom like a title block, not a banner.

Commit.

---

## Step 7. Polish pass

**Prompt**

```
Polish pass. Do not add features.

1. Go through every section at 1920, 1440, 1280, 1024, 768 and 390px and fix
   alignment to the grid. List each fix.
2. Verify every animation uses the motion tokens and nothing overshoots.
3. Test with prefers-reduced-motion and with a touch pointer.
4. Keyboard through the whole page and fix focus order and focus styles.
5. Run Lighthouse on the production build and report the four scores, LCP and
   CLS. Fix anything under the targets in section 10.
6. Check the page with JavaScript disabled.
7. Re-read section 2 of CLAUDE.md and confirm no hard rule is broken.
```

Then do your own review using the list below.

---

## Your own review, before calling version 1 done

Open the site fresh and scroll top to bottom once without stopping. Then ask:

- **After ten seconds on the hero, do I know the company name and what kind of company it is?**
- **After section 2, can I repeat what the company does in my own words?**
- **Does anything move that does not need to?** Remove it.
- **Does anything look like a template?** Usual suspects: icons, button hover, card-like boxes, centred text. Have them redrawn on the grid.
- **Is the blue section the most memorable part?** It should be.
- **Show it to one person from a manufacturing company without explaining anything.** Ask them the three questions from section 1 of `CLAUDE.md`. Their answers are the real test.

---

## After version 1

In this order:

1. Replace hero photographs with licensed, full-resolution images.
2. Replace placeholder drawings with real ones and re-author the six annotation regions.
3. Supply the footer visual, contact email and city.
4. Confirm the open claims in section 12 of `CLAUDE.md`.
5. Deploy the static export.
6. Only then consider further pages (thesis, industries, careers).
