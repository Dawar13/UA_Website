# Integrations: section and detail page

Addition to the Utopian Autonomy website. Follows every rule in `CLAUDE.md` (design tokens, chamfer, hairlines, copy in `content/site.ts`, British spelling, no em-dashes). Two parts are built:

1. A compact section on the home page with a programmatic schematic.
2. A detail page at `/integrations`, opened from the section's "Read how it works" link.

**What the section must signal:** no migration, no heavy customisation, working from the first day.

> **As built (lead's note).** This brief was written against an earlier page map. The site now has Architecture and Machine vision as well, so the section is `07 / INTEGRATIONS`, Platform `08 / THE PLATFORM` and the footer `09 / START` (sheet numbers out of 09). Every demo button reads `Book a demo` and opens the founder's Calendly (founder, third round), so the detail page's call to action does too. Where this file and `CLAUDE.md` disagree, `CLAUDE.md` (sections 6.8 and 6.11) records what was built.

---

## 1. Placement and changes to the existing site

- Insert the new section between Deployment and Platform. Section id `integrations`.
- Its label is `05 / INTEGRATIONS`. Renumber Platform to `06 / THE PLATFORM` and the footer label to `07 / START`.
- Add `Integrations` to the navigation between `Deployment` and `Platform`.
- Add the route `app/integrations/page.tsx` for the detail page. It uses the same frame, navigation and footer.
- Add to `CLAUDE.md` section 4 (page map) and section 6 so the file stays the source of truth.

---

## 2. Data: the single source for both parts

Everything below lives in `content/site.ts` as one array. The schematic, the detail-page table and the system count are all generated from it. Adding or removing a name in the data must re-flow the drawing with no other change.

| Tag | Group | Direction | Systems |
|---|---|---|---|
| A | Drawing formats | in | PDF, DWG, DXF, STEP, TIFF, JPEG, PNG, Paper scans, Phone photos |
| B | PDM and PLM | in | SOLIDWORKS PDM, Autodesk Vault, PTC Windchill, Siemens Teamcenter |
| C | ERP and accounts | both | SAP S/4HANA, SAP Business One, Microsoft Dynamics 365 Business Central, Oracle NetSuite, Epicor Kinetic, Infor CloudSuite Industrial, TallyPrime |
| D | Enterprise procurement | both | SAP Ariba, Coupa, Jaggaer |
| E | Trade and classification | out | SAP Global Trade Services, Oracle Global Trade Management, Thomson Reuters ONESOURCE Global Trade |
| F | Everyday tools | both | Microsoft Excel, SharePoint, Google Drive, Outlook, WhatsApp |

Closing line, shown under the schematic and on the detail page: `Any other system, through a CSV or Excel export.`

```ts
export type Direction = 'in' | 'out' | 'both';

export interface IntegrationGroup {
  tag: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  name: string;
  direction: Direction;   // relative to the engine
  side: 'left' | 'right'; // A, B, C left. D, E, F right.
  systems: string[];
  holds: string;          // detail page: what it holds today
  gains: string;          // detail page: what it gains
}
```

System names are set as text in IBM Plex Mono. No vendor logos anywhere.

---

## 3. Home page section (compact)

### 3.1 Layout

- White background. Section padding reduced to 96px desktop, 72px tablet, 56px mobile. The whole section should fit in one viewport at 1440 by 900.
- Left, columns 1 to 4: label, headline, sub-line, three points, link.
- Right, columns 5 to 12: the schematic.

### 3.2 Copy

**Label:** `05 / INTEGRATIONS`

**Headline:** Works with the systems you already run.

**Sub-line:** No migration and no rebuild. The engine reads from your existing systems, hands its results back to them, and is useful from the first day.

**Three points** (mono numeral, title in body weight 500, one line of Small text):

| No. | Title | Line |
|---|---|---|
| 01 | Fits in | Your teams keep their screens. Answers arrive in the ERP, in Excel, by email or on WhatsApp. |
| 02 | Adds to what you own | Your ERP, PLM and procurement systems hold better data once the engine has read your drawings. |
| 03 | Quick to start | Point it at your drawings, connect your ERP, ask the first question. |

**Link:** `Read how it works` with the standard arrow, to `/integrations`.

### 3.3 The schematic (`IntegrationSchematic.tsx`)

A connection schematic in the style of an engineering diagram: blocks, terminals, rails and orthogonal lines. Inline SVG, generated from the data in section 2. No hand-placed coordinates: every position is computed from the array.

**Structure**

```
 A  DRAWING FORMATS                                        D  ENTERPRISE PROCUREMENT
 ├ PDF            ▪─┐                                  ┌─▪ SAP Ariba
 ├ DWG            ▪─┤                                  ├─▪ Coupa
 ├ ...            ▪─┤        ┌──────────────────┐      └─▪ Jaggaer
 └ Phone photos   ▪─┴──▶── A │                  │ D ──◀▶──┘
                             │     DRAWING      │
 B  PDM AND PLM              │   INTELLIGENCE   │          E  TRADE AND CLASSIFICATION
 ├ SOLIDWORKS PDM ▪─┐        │      ENGINE      │      ┌─▪ SAP Global Trade Services
 ├ ...            ▪─┴──▶── B │                  │ E ──▶──┤ ...
                             │                  │
 C  ERP AND ACCOUNTS         │                  │          F  EVERYDAY TOOLS
 ├ SAP S/4HANA    ▪─┐        │                  │      ┌─▪ Microsoft Excel
 ├ ...            ▪─┴─◀▶── C │                  │ F ──◀▶──┤ ...
                             └──────────────────┘

 ◀──────────────────── YOUR SYSTEMS STAY IN PLACE ────────────────────▶
```

**Parts**

- **Engine block.** Centre. `--blue-deep` fill, white text, chamfered top-right (`--chamfer-m`). Six ports on its edges, three left and three right, each a 7px white square with its tag letter in mono beside it.
- **Group block.** A header row (tag letter in a small outlined square, group name in the Label style) on a `--line-strong` hairline, then one row per system on `--line` hairlines. Row height 22px. System name in Plex Mono 0.75rem.
- **Terminal.** A 5px filled square at the end of each system row, on the side facing the engine.
- **Rail.** A vertical 1px line joining all terminals of one group.
- **Trunk.** One orthogonal line from the rail's midpoint to the matching engine port. Horizontal and vertical segments only.
- **Direction mark.** A small filled arrowhead on each trunk: towards the engine for `in`, away for `out`, one each way for `both`.
- **Dimension line.** Beneath the whole schematic, a full-width dimension line with arrowheads at both ends and extension ticks, labelled in mono: `YOUR SYSTEMS STAY IN PLACE`.
- **Title block.** Bottom-right corner, a small three-row hairline table in mono: `INTEGRATION SCHEMATIC` / `SYSTEMS AND FORMATS: {count}` / `SHEET 05`. The count is computed from the data.
- **Closing line.** Under the schematic, Small text, muted: `Any other system, through a CSV or Excel export.`

**Behaviour**

- On entering the viewport, once, about 1.8 seconds: the engine block fills, trunks draw outward from the ports (stroke-dashoffset), rails draw, then each group's rows fade in top to bottom with a 30ms stagger, then the dimension line draws from the centre outward.
- Hover or keyboard focus on a group: its trunk, rail and terminals turn `--blue-signal`; the other groups drop to 40% opacity; a single short dash travels once along the trunk in the direction the data moves. `--t-fast` transitions.
- Hover on a system row: its terminal and its short lead to the rail turn `--blue-signal`.
- Each group block is a focusable element with an accessible name such as `ERP and accounts, reads and writes, 7 systems`.
- Reduced motion: everything visible immediately, no travelling dash.

**Responsive**

- 1024px and up: as drawn, three groups each side.
- 768 to 1023px: text above, schematic below at full width.
- Below 768px: the engine block sits at the top; a single vertical rail runs down the left edge with the six group blocks hanging off it in order A to F, each with its direction mark where it joins the rail. The dimension line is dropped; the title block stays.

---

## 4. Detail page (`/integrations`)

### 4.1 Layout

- White. Same frame, navigation and footer as the home page.
- Top: label `INTEGRATIONS`, page title as `h1` in the Statement style, intro paragraph, then the schematic at full content width.
- Below: a two-column body. Left, columns 1 to 3, a sticky index of the six section numerals and titles in mono, with the active one marked by a short tick. Right, columns 5 to 11, the text, maximum 60 characters per line.
- Tables use hairline rows, no fills, mono for the first column.
- Each section opens on a full-width hairline with its numeral.
- Ends with the standard call to action, then the trademark note in Small muted text.

### 4.2 Page copy

Everything from here to the end of section 4 is the copy for the page, in order.

---

# Works with the systems you already run

Utopian Autonomy connects to the software your teams use every day. Your drawings stay where they are stored. Your ERP stays the record of what you make and what you buy. The engine reads from both, does its work, and hands the result back into the same systems. There is nothing to migrate and nothing to replace.

## 01 Nothing to migrate

Most new software asks you to move your data into it before it does anything. Ours does not. The engine goes to the data.

- **Drawings are read where they already live.** A PDM or PLM vault, a shared drive, a folder of old scans. Every common format is accepted, including a photograph of a print taken on a phone.
- **Commercial history is read from your ERP or accounting system.** Items, purchase orders, prices, suppliers and bills of material.
- **Your people keep the screens they know.** Results appear in the ERP, in Excel, in email or on WhatsApp, wherever the question was asked.

Because nothing moves, nothing has to be cleaned, re-entered or relearned before the first result arrives.

## 02 Your existing systems become more useful

Each system you own already holds part of the picture. The drawing says what a part is. The ERP says what it cost and who supplied it. The procurement system says what was quoted. Until now these have not been able to talk to each other, because the drawing was a picture and the rest was data.

The engine turns the drawing into data, joins the parts of the picture together, and writes the improvement back. The systems you have already paid for return more.

| System | What it holds today | What it gains |
|---|---|---|
| ERP and accounts | Items, purchase orders, prices, suppliers, bills of material | Clear, structured part descriptions in place of short codes. Past purchases that can be compared by what the part actually is. Bills of material drafted and updated from the drawing. |
| PDM and PLM | Drawings and revisions, found by file name or number | Drawings found by what is on them: shape, material, tolerance, note. Each drawing linked to what the part cost and who made it. |
| Enterprise procurement | Enquiries, supplier quotations, awards | Each enquiry goes out with a benchmark from your own history. Quotations come back and are compared on equal terms. |
| Trade and classification | Product records waiting for a customs code | Part descriptions precise enough to be classified correctly the first time. |
| Everyday tools | Spreadsheets, shared folders, mailboxes, chats | Questions asked and answered in the tools people already open every morning. |

## 03 Running from the first day

Setting up does not need a project team.

1. **Point the engine at your drawings.** A vault, a folder or an upload.
2. **Connect your ERP, or export from it.** A standard export of items and purchase orders is enough to begin.
3. **Choose where answers should arrive.** The ERP, a spreadsheet, a mailbox, a WhatsApp number.
4. **Ask the first question.**

There are no consultants to bring in, no custom development, and no change to the way your ERP is configured. Connections can be added one at a time. The engine can read the first drawing before the second system is connected, so value does not wait for the full set-up.

## 04 You stay in control

- **Your ERP remains the system of record.** The engine prepares changes. It does not take ownership of your data.
- **Nothing is posted without approval.** A new bill of material, an updated part description or a purchase document is prepared as a draft. A named person reviews it and approves it, and only then is it written. Every change is logged.
- **The engine reads only what you connect.** Systems and folders you have not connected are not touched.
- **Your data stays where you decide.** On your own premises, or on our inference cloud.

## 05 Systems and formats

| | Group | The engine | Systems |
|---|---|---|---|
| A | Drawing formats | reads | PDF, DWG, DXF, STEP, TIFF, JPEG, PNG, paper scans, phone photos |
| B | PDM and PLM | reads | SOLIDWORKS PDM, Autodesk Vault, PTC Windchill, Siemens Teamcenter |
| C | ERP and accounts | reads and writes | SAP S/4HANA, SAP Business One, Microsoft Dynamics 365 Business Central, Oracle NetSuite, Epicor Kinetic, Infor CloudSuite Industrial, TallyPrime |
| D | Enterprise procurement | reads and writes | SAP Ariba, Coupa, Jaggaer |
| E | Trade and classification | writes | SAP Global Trade Services, Oracle Global Trade Management, Thomson Reuters ONESOURCE Global Trade |
| F | Everyday tools | reads and writes | Microsoft Excel, SharePoint, Google Drive, Outlook, WhatsApp |

## 06 If your system is not listed

If it can export to CSV or Excel, the engine can work with it. Tell us what you run and we will show you the engine working on your own data.

**Call to action:** `Request a demo`

**Trademark note (Small, muted, at the foot of the page):** All product and company names are trademarks of their respective owners. They are listed to indicate compatibility and do not imply partnership or endorsement.

---

## 5. Prompt for Claude Code

```
Read INTEGRATIONS_SECTION.md and CLAUDE.md. The current code is the source of
truth for existing design decisions.

1. Add the integration groups to content/site.ts using the type in section 2,
   with the holds and gains text from the table in section 4.2.
2. Build IntegrationSchematic.tsx as specified in section 3.3. All positions
   are computed from the data. Show me the static schematic first, at 1440 and
   390px, before adding any animation.
3. After I approve it, add the draw-in sequence, the hover and focus behaviour,
   and the reduced-motion version.
4. Build the home page section from section 3 and insert it between Deployment
   and Platform. Renumber the section labels and add the navigation link.
5. Build the /integrations page from section 4, reusing the schematic.
6. Update CLAUDE.md to include the new section and page.

Check: adding one system name to content/site.ts re-flows the schematic and
updates the count in the title block with no other change.
```

---

## 6. Before publishing

- Every name in section 2 is a claim that it works today. Remove any that cannot be shown working in a demo, and add it back when it can.
- "From the first day" is a promise about set-up time. Keep it only if a new customer can reach a first result on day one without help from the Utopian team.
- Confirm each product name against the vendor's current naming.
- Keep the trademark note. It is what allows the names to be listed without a partnership.
