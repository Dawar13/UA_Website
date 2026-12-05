// All visible copy, image references and panel data for the site.
// Components never hard-code copy: add or change text here only.
// Rules (CLAUDE.md section 2): British spelling, no em-dashes, no emoji,
// no exclamation marks, no claims that are not in CLAUDE.md.

import type { LogoKey } from '@/lib/images'

export type SectionLabelData = { index: string; text: string }

export type ImageKey =
  | 'hero-01'
  | 'hero-02'
  | 'hero-03'
  | 'drawing-01'
  | 'drawing-02'
  | 'drawing-03'
  | 'drawing-04'
  | 'drawing-05'
  | 'drawing-06'
  | 'blueprint'
  | 'footer-01'
  | 'deployment-01'
  | 'deployment-02'
  | 'deployment-03'
  /** Engine panel 07: the founder's database and shop floor dashboard icons, white on transparent */
  | 'icon-database'
  | 'icon-monitor'

export type DrawingKey =
  | 'drawing-01'
  | 'drawing-02'
  | 'drawing-03'
  | 'drawing-04'
  /** Excavator bucket assembly, sheet 1: orthographic views, sections and title block */
  | 'drawing-05'
  /** Excavator bucket assembly, sheet 2: pin sections and an isometric view */
  | 'drawing-06'
  | 'blueprint'

/** Normalised [x, y, width, height], each between 0 and 1, relative to the drawing image. */
export type Region = [number, number, number, number]

export type HighlightColour = 'amber' | 'cyan' | 'rose' | 'lime'

/** Panel 04: the features matched on both flange drawings (outer diameter, bolt circle, bore) */
export type MatchKey = 'od' | 'pcd' | 'bore'

/**
 * One drawing in panel 04's comparison. Its front view's centre, normalised to
 * the image [x, y], and for each feature the circle's radius as a fraction of
 * the image width, plus the x (normalised) of the marker on that circle when
 * the pair sits side by side (`row`) and when it is stacked on phones (`stack`).
 * Markers sit on the lower half of the circle, except on the lower sheet of the
 * stack, where they sit on the upper half (each leader runs to the node by the
 * shortest way). Side by side, the left sheet's markers fall right to left in
 * lane order and the right sheet's left to right, so no leader crosses another;
 * stacked, both sheets share each feature's x, so the leaders run straight.
 */
export type MatchSheet = {
  centre: [number, number]
  features: Record<MatchKey, { r: number; row: number; stack: number }>
}

export type EngineVisual =
  | { kind: 'single'; drawing: DrawingKey }
  | { kind: 'grid'; drawings: [DrawingKey, DrawingKey, DrawingKey, DrawingKey] }
  | { kind: 'annotate'; drawing: DrawingKey }
  | { kind: 'pair'; drawings: [DrawingKey, DrawingKey] }
  | { kind: 'cost'; drawing: DrawingKey }
  /** One drawing shown as a detail: focus point (0 to 1) and zoom factor */
  | { kind: 'detail'; drawing: DrawingKey; focus: [number, number]; zoom: number }
  /**
   * Panel 07 (founder, copy round 2): the detail crop starts flat, tilts back in perspective, a stack
   * of drawings forms behind it and the stack is wired to the parts database and the shop floor's
   * dashboard (the founder's two white icons). On a blue frame, so the icons read.
   */
  | { kind: 'archive'; drawing: DrawingKey; focus: [number, number]; zoom: number }
  | { kind: 'blueprint'; drawing: 'blueprint' }

export type EnginePanel = {
  number: string
  tag: string
  /** A small outlined label beside the tag, naming who the panel speaks to when it is not the page's usual reader */
  audience?: string
  title: string
  body: string
  visual: EngineVisual
  /** Text alternative for the panel's visual */
  alt: string
}

const enginePanels: readonly EnginePanel[] = [
  {
    number: '01',
    tag: 'The engine',
    title: 'It starts with one drawing.',
    body: 'A drawing decides most of what a part will cost and how hard it will be to make. Geometry, tolerances, material, finish and notes are all there, in a file nobody can search. We begin by reading it properly.',
    visual: { kind: 'single', drawing: 'drawing-01' },
    alt: 'Engineering drawing of a flange assembly, with a front view, section A-A and an isometric view',
  },
  {
    number: '02',
    tag: 'The engine',
    title: 'Then every drawing you have.',
    body: 'Decades of drawings across sites, formats and templates, including scans and hand-marked prints. The engine processes the full archive, so a part designed fifteen years ago is as easy to find as one released last week.',
    // drawing-01 stays first (top left): panel 01's drawing shrinks into that cell
    visual: { kind: 'grid', drawings: ['drawing-01', 'drawing-02', 'drawing-05', 'drawing-04'] },
    alt: 'Four engineering drawings in a grid: the flange assembly, a transmission layout, an excavator bucket assembly and a flange coupling',
  },
  {
    number: '03',
    tag: 'The engine',
    title: 'However messy, the signal comes out.',
    body: 'Skewed scans, stamps, faded prints and handwritten revisions. The engine locates and extracts what matters: dimensions, tolerances, material, surface treatment, title block and revision.',
    visual: { kind: 'annotate', drawing: 'drawing-02' },
    alt: 'A scanned transmission layout with six features highlighted in turn: two dimensions, a fit note, a part call-out, the revision block and the title block',
  },
  {
    number: '04',
    tag: 'Procurement',
    title: 'Buy with evidence.',
    body: 'Search millions of parts in seconds. Find every similar part you have bought before, what you paid and from whom. Set a benchmark before the enquiry goes out, compare supplier quotations on equal terms, and consolidate parts that differ only in name.',
    visual: { kind: 'pair', drawings: ['drawing-01', 'drawing-04'] },
    alt: 'Two flange drawings compared: the outer diameter, bolt circle and bore are marked on both and matched pair by pair',
  },
  {
    number: '05',
    tag: 'Estimation and quotation',
    // Founder: the rest of the page speaks to manufacturers who design products; this panel is for their suppliers
    audience: 'For suppliers',
    title: 'Estimate and quote from your own history.',
    body: 'A new enquiry is matched against past jobs with similar geometry, material and process. Estimators start from real costs and real routings, and the quotation goes out while the customer is still deciding.',
    visual: { kind: 'cost', drawing: 'drawing-04' },
    alt: 'A flange coupling drawing with its bill of materials, above a strip that divides the cost into material, machining, finishing, inspection and overhead',
  },
  {
    number: '06',
    tag: 'Cost and rework',
    title: 'Stop paying for the same mistake twice.',
    body: 'Reuse a proven design before drawing a new one. See which features caused rejection, rework or cost overruns on similar parts, before the drawing is released.',
    visual: { kind: 'single', drawing: 'drawing-06' },
    alt: 'Second sheet of an excavator bucket assembly drawing: two sections through the hinge pins and an isometric view of the bucket',
  },
  {
    number: '07',
    tag: 'Process',
    title: 'Carry what the shop floor learns back to the drawing.',
    body: 'Defects, deviations and process changes are linked to the parts and features they came from. The next process plan starts from what the last one learned.',
    visual: { kind: 'archive', drawing: 'drawing-01', focus: [0.72, 0.39], zoom: 2.35 },
    alt: 'The close view of the flange section draws back into its drawing, which shrinks onto a stack of drawings. The stack is wired to a parts database and the database to an analytics dashboard, and data flows from the analytics back to the drawings.',
  },
  {
    number: '08',
    tag: 'Industries',
    title: 'For every industry that builds from drawings.',
    body: 'Machinery and capital equipment, automotive and electric vehicles, aerospace and defence, electronics, energy and heavy engineering. If the work begins with a drawing, the engine applies.',
    visual: { kind: 'blueprint', drawing: 'blueprint' },
    alt: 'The transmission layout redrawn as white linework on blue',
  },
]

// ---------------------------------------------------------------------------
// Integrations (founder: INTEGRATIONS_SECTION.md). One array is the single
// source for the schematic, the detail-page tables and the system count:
// adding or removing a name here re-flows the drawing with no other change.
// Every name is a claim that it works today (CLAUDE.md section 12).
// ---------------------------------------------------------------------------

/** Direction of the data, relative to the engine */
export type Direction = 'in' | 'out' | 'both'
export type IntegrationTag = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export interface IntegrationGroup {
  tag: IntegrationTag
  name: string
  /** Relative to the engine: in (the engine reads), out (writes), both */
  direction: Direction
  /** Side of the engine in the wide schematic: A, B, C left; D, E, F right */
  side: 'left' | 'right'
  /** Set as text in IBM Plex Mono; in the schematic a small ink logo follows each that has one (integrationLogos) */
  systems: readonly string[]
  /** Detail page, section 02: what the group's systems hold today (drawing formats have no row) */
  holds?: string
  /** Detail page, section 02: what they gain */
  gains?: string
}

const integrationGroups: readonly IntegrationGroup[] = [
  {
    tag: 'A',
    name: 'Drawing formats',
    direction: 'in',
    side: 'left',
    systems: ['PDF', 'DWG', 'DXF', 'STEP', 'TIFF', 'JPEG', 'PNG', 'Paper scans', 'Phone photos'],
  },
  {
    tag: 'B',
    name: 'PDM and PLM',
    direction: 'in',
    side: 'left',
    systems: ['SOLIDWORKS PDM', 'Autodesk Vault', 'PTC Windchill', 'Siemens Teamcenter'],
    holds: 'Drawings and revisions, found by file name or number',
    gains:
      'Drawings found by what is on them: shape, material, tolerance, note. Each drawing linked to what the part cost and who made it.',
  },
  {
    tag: 'C',
    name: 'ERP and accounts',
    direction: 'both',
    side: 'left',
    systems: [
      'SAP S/4HANA',
      'SAP Business One',
      // a no-break space keeps "Dynamics 365" together where the schematic wraps the name
      'Microsoft Dynamics 365 Business Central',
      'Oracle NetSuite',
      'Epicor Kinetic',
      'Infor CloudSuite Industrial',
      'TallyPrime',
    ],
    holds: 'Items, purchase orders, prices, suppliers, bills of material',
    gains:
      'Clear, structured part descriptions in place of short codes. Past purchases that can be compared by what the part actually is. Bills of material drafted and updated from the drawing.',
  },
  {
    tag: 'D',
    name: 'Enterprise procurement',
    direction: 'both',
    side: 'right',
    systems: ['SAP Ariba', 'Coupa', 'Jaggaer'],
    holds: 'Enquiries, supplier quotations, awards',
    gains:
      'Each enquiry goes out with a benchmark from your own history. Quotations come back and are compared on equal terms.',
  },
  {
    tag: 'E',
    name: 'Trade and classification',
    direction: 'out',
    side: 'right',
    systems: ['SAP Global Trade Services', 'Oracle Global Trade Management', 'Thomson Reuters ONESOURCE Global Trade'],
    holds: 'Product records waiting for a customs code',
    gains: 'Part descriptions precise enough to be classified correctly the first time.',
  },
  {
    tag: 'F',
    name: 'Everyday tools',
    direction: 'both',
    side: 'right',
    systems: ['Microsoft Excel', 'SharePoint', 'Google Drive', 'Outlook', 'WhatsApp'],
    holds: 'Spreadsheets, shared folders, mailboxes, chats',
    gains: 'Questions asked and answered in the tools people already open every morning.',
  },
]

/**
 * Founder: a small logo beside each system in the schematic, keyed by the name
 * as written above (rename a system, rename its key). Formats have none. The
 * marks are the vendors' own, set in ink by scripts/build-images.mjs from
 * assets-src/logos/.
 */
const integrationLogos: Readonly<Record<string, LogoKey>> = {
  'SOLIDWORKS PDM': 'dassault',
  'Autodesk Vault': 'autodesk',
  'PTC Windchill': 'ptc',
  'Siemens Teamcenter': 'siemens',
  'SAP S/4HANA': 'sap',
  'SAP Business One': 'sap',
  'Microsoft Dynamics 365 Business Central': 'dynamics365',
  'Oracle NetSuite': 'oracle',
  'Epicor Kinetic': 'epicor',
  'Infor CloudSuite Industrial': 'infor',
  TallyPrime: 'tally',
  'SAP Ariba': 'sap',
  Coupa: 'coupa',
  Jaggaer: 'jaggaer',
  'SAP Global Trade Services': 'sap',
  'Oracle Global Trade Management': 'oracle',
  'Thomson Reuters ONESOURCE Global Trade': 'thomsonreuters',
  'Microsoft Excel': 'excel',
  SharePoint: 'sharepoint',
  'Google Drive': 'googledrive',
  Outlook: 'outlook',
  WhatsApp: 'whatsapp',
}

/** Systems and formats named across all groups: computed, never typed */
export const INTEGRATION_COUNT = integrationGroups.reduce((n, g) => n + g.systems.length, 0)

/** Fills {name} placeholders in a copy template */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (all, k: string) => (k in values ? String(values[k]) : all))
}

/** Detail page body: each section is a run of these blocks, in order */
export type IntegrationsBlock =
  | { kind: 'p'; text: string }
  /** Bulleted points, each with a lead sentence set in weight 500 */
  | { kind: 'points'; items: readonly { lead: string; text: string }[] }
  /** Numbered steps, each with a lead sentence set in weight 500 */
  | { kind: 'steps'; items: readonly { lead: string; text?: string }[] }
  /** Table generated from the groups' `holds` and `gains`, in `integrationsPage.gains.order` */
  | { kind: 'gains' }
  /** Table generated from the groups: tag, group, what the engine does, systems */
  | { kind: 'systems' }
  /** The closing line: any other system, through a CSV or Excel export */
  | { kind: 'closing' }
  /** The demo button */
  | { kind: 'cta' }

/** Total number of labelled sheets (sections after the hero). */
export const SHEET_COUNT = 9

/** Demo bookings: the founder's Calendly (30 minutes). Used by the nav's and the footer's button. */
export const BOOKING_URL = 'https://calendly.com/dawar1/30min'

export const site = {
  meta: {
    title: 'Utopian Autonomy | Intelligence for the industrial world',
    description:
      'Utopian Autonomy builds intelligence software for manufacturers. The Drawing Intelligence Engine reads engineering drawings and manufacturing records, and turns them into faster quotations, better buying decisions and a lower cost of production.',
    /**
     * Link previews (WhatsApp, X, LinkedIn, Slack, iMessage): the footer
     * photograph (built by scripts/build-images.mjs as `share`) with this copy.
     * The description is the line people read before deciding to click.
     */
    share: {
      siteName: 'Utopian Autonomy',
      title: 'Utopian Autonomy',
      // The company line, not the wedge: short, large, and about what changes.
      description: 'The industrial world is learning to think for itself.',
      // Alternates:
      // 'Rewiring how the world makes things.'
      // 'Every factory will think. We are building how.'
      imageAlt:
        'A gantry crane drawn half in blueprint linework and half in finished steel, its grab hanging over a lit industrial works at night',
    },
  },

  a11y: {
    skipLink: 'Skip to content',
  },

  nav: {
    wordmark: 'Utopian Autonomy',
    homeLabel: 'Utopian Autonomy, back to top',
    /** The wordmark's name on any page other than the home page, where it opens the home page */
    homePageLabel: 'Utopian Autonomy, home page',
    links: [
      { label: 'What we do', href: '#what-we-do' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Engine', href: '#engine' },
      { label: 'Vision', href: '#vision' },
      { label: 'Deployment', href: '#deployment' },
      { label: 'Integrations', href: '#integrations' },
      { label: 'Platform', href: '#platform' },
    ],
    /** Opens the founder's Calendly in a new tab (Button adds target and rel for external links) */
    cta: { label: 'Book a demo', href: BOOKING_URL },
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    menuTitle: 'Menu',
  },

  /** Sheet border zone marks */
  frame: {
    columns: ['1', '2', '3', '4'],
    rows: ['A', 'B', 'C', 'D'],
  },

  sheet: {
    word: 'Sheet',
  },

  hero: {
    /** The page's h1 (founder: make the promise the headline) */
    headline: 'Find any part, drawing or price in seconds.',
    /** The small line above the headline */
    tagline: 'Intelligence for the industrial world.',
    // Alternates under consideration (CLAUDE.md section 12, item 6):
    // 'Engineering intelligence for manufacturers.'
    // 'The intelligence layer for manufacturing.'
    /**
     * The hero films, in the founder's order (third round). Built by scripts/build-videos.mjs
     * into public/video/; `poster` is each clip's first frame (built by build-images), which
     * paints first and is the still for reduced motion. objectPosition is the focal point:
     * x decides the portrait phone crop, y the wide desktop crop. Only the first clip has a
     * description; the others are decorative, like the photographs before them.
     */
    videos: [
      {
        poster: 'hero-01' as ImageKey,
        src: '/video/hero-01.mp4',
        alt: 'A rocket engine firing on a test stand at night',
        // the nozzle sits at about 24% across: on a phone this keeps it at the left of the
        // crop with the flame's shock diamonds running across the frame
        objectPosition: '30% 50%',
      },
      { poster: 'hero-02' as ImageKey, src: '/video/hero-02.mp4', alt: '', objectPosition: '50% 50%' },
      { poster: 'hero-03' as ImageKey, src: '/video/hero-03.mp4', alt: '', objectPosition: '40% 60%' },
    ],
    /** Axis letters for the optional cursor grid coordinate readout (CursorGrid showCoordinates) */
    cursorGrid: { x: 'X', y: 'Y' },
  },

  whatWeDo: {
    id: 'what-we-do',
    label: { index: '01', text: 'What we do' } as SectionLabelData,
    statement:
      'Utopian Autonomy reads your engineering drawings and manufacturing records, finds any part in seconds, ends the retyping, and turns them into better buying decisions, faster quotations and a lower cost of production.',
  },

  // New section requested by the founder: exploded, scroll-driven view of the
  // four layers of the system. Copy marked for founder review in CLAUDE.md
  // section 12.
  layers: {
    id: 'architecture',
    label: { index: '02', text: 'Architecture' } as SectionLabelData,
    heading: 'Four layers between a raw file and a better margin.',
    intro:
      'Each layer is built on the one beneath it. Scroll to take the system apart, from the records you already hold to the value they return.',
    scrollHint: 'Scroll to separate the layers',
    /** Accessible name of the exploded drawing */
    drawingLabel:
      'Exploded drawing of the four layers. At the base, a flange assembly drawing. Above it, the values read from the drawing, each tied to its feature. Above those, four agents for procurement, estimation, engineering and production. At the top, their decisions bundled into four outcomes.',
    /** Accessible name of the layer number rail */
    railLabel: 'Layers',
    /** Phones: the counter in the sticky drawing pane, set as "Layer 02 / 04" */
    counterWord: 'Layer',
    layers: [
      {
        key: 'data',
        number: '01',
        tag: 'Layer 01 / Data',
        planeLabel: 'Data',
        title: 'Every record you already hold.',
        body: 'Engineering drawings, bills of material, enquiries, quotations, purchase history, and quality and production records. They arrive as they are kept today: CAD exports, PDFs, scans and spreadsheets, spread across sites, formats and decades. Nothing has to be retyped or cleaned before the work begins.',
        specs: [
          { k: 'Sources', v: 'Drawings, bills of material, enquiries, quotations, purchase history, quality and production records' },
          { k: 'Formats', v: 'CAD exports, PDFs, scans, spreadsheets' },
          { k: 'Condition', v: 'As kept. Nothing cleaned first' },
        ],
      },
      {
        key: 'semantic',
        number: '02',
        tag: 'Layer 02 / Read and connect',
        planeLabel: 'Read and connect',
        title: 'Read for meaning, not for characters.',
        body: 'The engine reads each document the way an experienced engineer would. A diameter is understood as a diameter, a tolerance as a limit on a feature, a call-out as a material and a finish. Every part is linked to where it is used, similar parts, its revisions, suppliers, prices paid and quality history.',
        specs: [
          { k: 'Reads', v: 'Geometry, dimensions, tolerances, material, finish, notes, revision history' },
          { k: 'Links', v: 'Part, revision, supplier, cost, quality history' },
          { k: 'Produces', v: 'Structured, searchable part data' },
        ],
      },
      {
        key: 'agents',
        number: '03',
        tag: 'Layer 03 / Agents',
        planeLabel: 'Agents',
        title: 'Agents that coordinate across functions.',
        body: 'Specialised agents for procurement, estimation, engineering and production work from the same structured record. One finds every similar part bought before and what was paid. Another prices a new enquiry from past jobs and routings. Another fills part masters, BOM lines and quotation sheets, for a person to approve. Each passes its findings to the next, and every answer carries its evidence.',
        specs: [
          { k: 'Agents', v: 'Procurement, estimation, engineering, production' },
          { k: 'Record', v: 'One part history shared by every function' },
          { k: 'Answers', v: 'Returned with the evidence attached' },
        ],
      },
      {
        key: 'value',
        number: '04',
        tag: 'Layer 04 / Value',
        planeLabel: 'Value',
        title: 'Decisions that show up in the margin.',
        body: 'Parts are bought against a benchmark, not a guess. A proven part is reused before a new one is drawn. Quotations leave while the customer is still deciding. The same team quotes more, buys better and builds for less, and every decision is recorded so the next one starts further ahead.',
        specs: [
          { k: 'Outcomes', v: 'Faster quotations, better buying decisions, lower cost of production' },
          { k: 'Return', v: 'Protected margin and more revenue from the same team' },
          { k: 'Compounds', v: 'Every quotation, award and review is reused' },
        ],
      },
    ],
    /** Drawing shown on the data plane */
    dataDrawing: 'drawing-01' as DrawingKey,
    /** Values read from drawing-01 (flange assembly), shown as the semantic layer readout */
    extraction: {
      title: 'Read from sheet / Flange assembly',
      columns: ['Ref', 'Feature', 'Value'],
      rows: [
        { id: 'F01', k: 'Diameter', v: 'Ø180' },
        { id: 'F02', k: 'Bore', v: 'Ø95 H7 +0.035/0' },
        { id: 'F03', k: 'Bore', v: 'Ø44 H9 +0.062/0' },
        { id: 'F04', k: 'Bore', v: 'Ø38 H9 +0.06/0' },
        { id: 'F05', k: 'Length', v: '98 +0.03/0' },
        { id: 'F06', k: 'Holes', v: '4 × Ø9, POS Ø0.2 M' },
        { id: 'F07', k: 'Perpendicularity', v: '0.025' },
        { id: 'F08', k: 'Concentricity', v: 'Ø0.012' },
        { id: 'F09', k: 'Parallelism', v: '0.1 to A' },
        { id: 'F10', k: 'Chamfer', v: '10 × 45°' },
        { id: 'F11', k: 'Surface', v: 'Ra 1.6' },
        { id: 'MAT', k: 'Material', v: 'Steel AISI 1020' },
        { id: 'MAS', k: 'Mass', v: '2804.92 g' },
        { id: 'SHT', k: 'Scale / format', v: '1:1 / A3' },
      ],
      /** Phones: the readout sits in layer 02's text, condensed to these rows */
      compactRows: ['F01', 'F02', 'F05', 'F06', 'F07', 'F11', 'MAT'],
      /** Under the condensed readout; {shown} and {total} are filled in */
      compactNote: '{shown} of {total} values read from this sheet',
    },
    agents: [
      { id: 'PRC', name: 'Procurement' },
      { id: 'EST', name: 'Estimation' },
      { id: 'ENG', name: 'Engineering' },
      { id: 'PRD', name: 'Production' },
    ],
    outcomes: ['Faster quotations', 'Better buying', 'Lower cost', 'Less rework'],
  },

  howItWorks: {
    id: 'how-it-works',
    label: { index: '03', text: 'How it works' } as SectionLabelData,
    heading: 'From a drawing to a decision, in five steps.',
    steps: [
      {
        number: '01',
        title: 'Connect',
        icon: 'connect' as const,
        body: 'Drawings, bills of material, quotations and purchase records come in as they are: CAD exports, PDFs, scans and spreadsheets. Nothing has to be cleaned first.',
      },
      {
        number: '02',
        title: 'Read',
        icon: 'read' as const,
        body: 'The engine reads every drawing the way an experienced engineer would: geometry, dimensions, tolerances, material, finish, notes and revision history.',
      },
      {
        number: '03',
        title: 'Link',
        icon: 'structure' as const,
        body: 'Every part is linked to where it is used, what is similar, who supplied it and what it cost.',
      },
      {
        number: '04',
        title: 'Find and automate',
        icon: 'decide' as const,
        body: 'Ask in plain words and get the answer in seconds, with the evidence. Routine data entry is done for you.',
      },
      {
        number: '05',
        title: 'Compound',
        icon: 'compound' as const,
        body: 'Every quotation, award and review is recorded and reused. The system becomes more useful with each decision made on it.',
      },
    ],
  },

  engine: {
    id: 'engine',
    label: { index: '04', text: 'Drawing Intelligence Engine' } as SectionLabelData,
    heading: 'Everything starts with the drawing.',
    body: "Most of what decides a part's cost, quality and lead time is fixed on the drawing. We built the engine that reads it.",
    panels: enginePanels,
    /**
     * Panel 03 annotation on drawing-02. Six normalised [x, y, width, height]
     * regions, in the order the highlighter sweeps them, each placed on a real
     * feature of the sheet (checked by compositing onto the 736px file).
     * Colours cycle amber, cyan, rose, lime.
     */
    annotation: {
      drawing: 'drawing-02' as DrawingKey,
      regions: [
        { region: [0.062, 0.534, 0.069, 0.027] as Region, colour: 'amber' as HighlightColour }, // dimension: 2 13/32 over the drive shaft, arrow to arrow
        { region: [0.413, 0.33, 0.053, 0.022] as Region, colour: 'cyan' as HighlightColour }, // fit note: 3/8 RC-8 FIT
        { region: [0.797, 0.038, 0.183, 0.05] as Region, colour: 'rose' as HighlightColour }, // revision block, top right
        { region: [0.66, 0.357, 0.093, 0.037] as Region, colour: 'lime' as HighlightColour }, // part call-out: gear shift knob, no. 104
        { region: [0.629, 0.513, 0.018, 0.246] as Region, colour: 'amber' as HighlightColour }, // dimension: 6 1/4 overall height, arrow to arrow
        { region: [0.751, 0.905, 0.227, 0.047] as Region, colour: 'cyan' as HighlightColour }, // title block: drawn, checked, scale, size, drawing and revision number
      ],
    },
    /**
     * Panel 04 comparison: three features traced on both flange drawings and
     * led to a central node, where each pair is matched. `order` is the node's
     * row order (side by side). Circles measured on the image files (rays cast
     * from the centre, then composited back onto the 2500px and 768px files).
     */
    match: {
      // set in SVG text, so written as shown
      tags: { od: 'OD', pcd: 'PCD', bore: 'BORE' } as Record<MatchKey, string>,
      order: ['pcd', 'bore', 'od'] as MatchKey[],
      sheets: {
        // flange assembly: the front view's outer edge, the four-hole bolt circle (marker on the lower-right hole) and the bore
        'drawing-01': {
          centre: [0.2776, 0.4065],
          features: {
            od: { r: 0.2144, row: 0.1, stack: 0.1 },
            pcd: { r: 0.1284, row: 0.3684, stack: 0.372 },
            bore: { r: 0.0452, row: 0.245, stack: 0.245 },
          },
        },
        // flange coupling: the outer edge, the bolt circle through the four nuts (side by side, marker on the left nut) and the shaft bore
        'drawing-04': {
          centre: [0.2507, 0.407],
          features: {
            od: { r: 0.181, row: 0.4, stack: 0.1 },
            pcd: { r: 0.1263, row: 0.1244, stack: 0.372 },
            bore: { r: 0.0417, row: 0.26, stack: 0.245 },
          },
        },
      } as Partial<Record<DrawingKey, MatchSheet>>,
    },
    /** Panel 05 cost breakdown strip: proportions only, no figures */
    costStrip: {
      label: 'Cost build-up / matched against past jobs',
      items: [
        { label: 'Material', share: 0.32 },
        { label: 'Machining', share: 0.34 },
        { label: 'Finishing', share: 0.12 },
        { label: 'Inspection', share: 0.08 },
        { label: 'Overhead', share: 0.14 },
      ],
    },
    /**
     * Panel 07 (founder): the detail tilts onto a stack of drawings, wired to the parts
     * database and the shop floor's dashboard. Mono captions under the stack and the two
     * icons, shown where the frame is wide enough for them (components/engine/ArchiveVisual.tsx).
     */
    archive: {
      labels: { stack: 'Drawings', database: 'Parts data', monitor: 'Analytics' },
    },
    railLabel: 'Panels',
  },

  // Founder request: machine vision for quality assurance, the second wedge.
  // Copy written to the founder's brief, listed for review in CLAUDE.md section 12.
  vision: {
    id: 'vision',
    label: { index: '05', text: 'Machine vision' } as SectionLabelData,
    tag: 'Quality assurance',
    heading: 'Inspection that knows what the part should be.',
    body: "Line cameras see each part as it passes. The vision system checks it against the drawing it was made from, so a defect is judged by the part's own tolerances, not a generic rule. Every result is kept with its image and linked to the part, batch and machine that produced it.",
    specs: [
      { k: 'Input', v: 'Images and video from line cameras' },
      { k: 'Output', v: 'Pass, hold or reject, with the image and the reason' },
    ],
    capabilities: [
      {
        number: '01',
        title: 'Detect',
        body: 'Scratches, dents, porosity, burrs, cracks and discolouration, found on the line as the part passes the camera.',
      },
      {
        number: '02',
        title: 'Measure',
        body: 'Critical dimensions read from the image and checked against the tolerances on the drawing.',
      },
      {
        number: '03',
        title: 'Verify',
        body: 'Features, fasteners, labels and components confirmed present and in place before the part moves on.',
      },
      {
        number: '04',
        title: 'Trace',
        body: 'Each defect is linked to the feature, machine and process step it came from, and carried back to the engine.',
      },
    ],
    /**
     * Inspection view: an original line drawing of the turned part on
     * drawing-03 (stainless steel), in side profile. Every value is the
     * nominal and tolerance printed on that drawing; no measured readings.
     */
    inspection: {
      label:
        'A line camera view of a stainless steel turned part in side profile. A scan line passes along the part. Three dimensions from its drawing are checked and shown in tolerance: the journal diameter, Ø10 H7 +0.015/0, the flange diameter, Ø40 to ISO 2768-m, and the end length, 19 +0.1. A scratch on the hub is boxed and the part is put on hold.',
      camera: 'Cam 01 / Line scan',
      part: 'Turned part / Stainless steel',
      checks: [
        { id: 'C01', value: 'Ø10 H7 +0.015/0' },
        { id: 'C02', value: 'Ø40 ISO 2768-m' },
        { id: 'C03', value: '19 +0.1' },
      ],
      pass: 'In tolerance',
      defect: { id: 'D01', kind: 'Surface', state: 'Hold' },
      result: { label: 'Result', value: 'Hold' },
    },
  },

  deployment: {
    id: 'deployment',
    label: { index: '06', text: 'Deployment' } as SectionLabelData,
    heading: 'Runs where your data is allowed to be.',
    options: [
      {
        number: '01',
        title: 'On your premises',
        body: 'The platform can run entirely inside your own network. Drawings and commercial data stay within your walls.',
        // Founder's tile: a server rack inside a square frame
        image: 'deployment-01' as ImageKey,
      },
      {
        number: '02',
        title: 'On our inference cloud',
        // [CONFIRM] CLAUDE.md section 12, item 2
        body: "Or run on Utopian's own inference cloud, built for efficiency, with encryption, access control and audit logging as standard.",
        // Founder's tile: a white watercolour cloud
        image: 'deployment-02' as ImageKey,
      },
      {
        number: '03',
        title: 'On WhatsApp',
        body: 'Our agents also work where your teams already talk. Send a drawing or a question on WhatsApp and the answer comes back in the same chat.',
        // Founder's tile: the WhatsApp glyph on a slate tile (the founder's choice, overriding CLAUDE.md 6.6)
        image: 'deployment-03' as ImageKey,
      },
    ],
  },

  // Founder: INTEGRATIONS_SECTION.md, home page section 3. Between Deployment and Platform.
  integrations: {
    id: 'integrations',
    label: { index: '07', text: 'Integrations' } as SectionLabelData,
    heading: 'Works with the systems you already run.',
    subline:
      'Nothing to replace and nothing to move. We read from your PLM, ERP and folders, and write the results back.',
    points: [
      {
        number: '01',
        title: 'No new screens',
        body: 'Your team keeps working in the ERP, Excel, email or WhatsApp. Answers show up there.',
      },
      {
        number: '02',
        title: 'Better data in your systems',
        body: 'Details read from drawings are written back, so part records are complete and correct.',
      },
      {
        number: '03',
        title: 'Start in days',
        body: 'Share a folder of drawings and a purchase export. Ask your first question the same week.',
      },
    ],
    /** To the detail page */
    link: { label: 'Read how it works', href: '/integrations' },
    groups: integrationGroups,
    logos: integrationLogos,
    /** What the engine does with each group, by direction: the detail-page column and the accessible names */
    directions: { in: 'reads', out: 'writes', both: 'reads and writes' } as Record<Direction, string>,
    /** Under the schematic, and on the detail page under the systems table */
    closing: 'Any other system, through a CSV or Excel export.',
    schematic: {
      /**
       * The engine block's title, set in mono capitals (founder, fourth round: the company's
       * engine, not the drawing wedge alone). Where the block is too narrow for a line, the
       * line is split at its spaces.
       */
      engine: ['Utopian Autonomy', 'intelligence engine'],
      /** Dimension line beneath the schematic */
      dimension: 'Your systems stay in place',
      /** Title block, bottom-right: {count} is INTEGRATION_COUNT, {sheet} the section's sheet number */
      titleBlock: ['Integration schematic', 'Systems and formats: {count}', 'Sheet {sheet}'],
      /**
       * Accessible name of the whole drawing: {count} systems, {groups} groups, both from the data.
       * Each group block's own name (groupLabel) says what the engine does with it.
       */
      label:
        'Integration schematic: {count} systems and formats in {groups} groups, connected to the Utopian Autonomy intelligence engine. Your systems stay in place.',
      /** Accessible name of each group block: {name}, {direction} (from `directions`), {count} */
      groupLabel: '{name}, {direction}, {count} systems',
    },
  },

  // Founder: INTEGRATIONS_SECTION.md, section 4. The detail page at /integrations,
  // opened from the home section's link. Same frame, navigation and footer.
  integrationsPage: {
    path: '/integrations',
    meta: {
      title: 'Integrations | Utopian Autonomy',
      description:
        'Utopian Autonomy connects to the software your teams use every day. There is nothing to migrate and nothing to replace.',
    },
    /** Mono label at the top of the page (no sheet number: it is a detail of sheet 07) */
    label: 'Integrations',
    /** The page's h1, in the Statement style */
    title: 'Works with the systems you already run',
    intro:
      'Utopian Autonomy connects to the software your teams use every day. Your drawings stay where they are stored. Your ERP stays the record of what you make and what you buy. The engine reads from both, does its work, and hands the result back into the same systems. There is nothing to migrate and nothing to replace.',
    /** Accessible name of the sticky index of sections */
    indexLabel: 'On this page',
    /** Section 02's table: groups in this order, with these column heads */
    gains: {
      order: ['C', 'B', 'D', 'E', 'F'] as readonly IntegrationTag[],
      columns: ['System', 'What it holds today', 'What it gains'],
    },
    /** Section 05's table; the first column (the tag) has a visually hidden head */
    systemsTable: {
      columns: ['Tag', 'Group', 'The engine', 'Systems'],
    },
    sections: [
      {
        id: 'nothing-to-migrate',
        number: '01',
        title: 'Nothing to migrate',
        blocks: [
          {
            kind: 'p',
            text: 'Most new software asks you to move your data into it before it does anything. Ours does not. The engine goes to the data.',
          },
          {
            kind: 'points',
            items: [
              {
                lead: 'Drawings are read where they already live.',
                text: 'A PDM or PLM vault, a shared drive, a folder of old scans. Every common format is accepted, including a photograph of a print taken on a phone.',
              },
              {
                lead: 'Commercial history is read from your ERP or accounting system.',
                text: 'Items, purchase orders, prices, suppliers and bills of material.',
              },
              {
                lead: 'Your people keep the screens they know.',
                text: 'Results appear in the ERP, in Excel, in email or on WhatsApp, wherever the question was asked.',
              },
            ],
          },
          {
            kind: 'p',
            text: 'Because nothing moves, nothing has to be cleaned, re-entered or relearned before the first result arrives.',
          },
        ],
      },
      {
        id: 'more-useful',
        number: '02',
        title: 'Your existing systems become more useful',
        blocks: [
          {
            kind: 'p',
            text: 'Each system you own already holds part of the picture. The drawing says what a part is. The ERP says what it cost and who supplied it. The procurement system says what was quoted. Until now these have not been able to talk to each other, because the drawing was a picture and the rest was data.',
          },
          {
            kind: 'p',
            text: 'The engine turns the drawing into data, joins the parts of the picture together, and writes the improvement back. The systems you have already paid for return more.',
          },
          { kind: 'gains' },
        ],
      },
      {
        id: 'first-day',
        number: '03',
        title: 'Running from the first day',
        blocks: [
          { kind: 'p', text: 'Setting up does not need a project team.' },
          {
            kind: 'steps',
            items: [
              { lead: 'Point the engine at your drawings.', text: 'A vault, a folder or an upload.' },
              {
                lead: 'Connect your ERP, or export from it.',
                text: 'A standard export of items and purchase orders is enough to begin.',
              },
              {
                lead: 'Choose where answers should arrive.',
                text: 'The ERP, a spreadsheet, a mailbox, a WhatsApp number.',
              },
              { lead: 'Ask the first question.' },
            ],
          },
          {
            kind: 'p',
            text: 'There are no consultants to bring in, no custom development, and no change to the way your ERP is configured. Connections can be added one at a time. The engine can read the first drawing before the second system is connected, so value does not wait for the full set-up.',
          },
        ],
      },
      {
        id: 'control',
        number: '04',
        title: 'You stay in control',
        blocks: [
          {
            kind: 'points',
            items: [
              {
                lead: 'Your ERP remains the system of record.',
                text: 'The engine prepares changes. It does not take ownership of your data.',
              },
              {
                lead: 'Nothing is posted without approval.',
                text: 'A new bill of material, an updated part description or a purchase document is prepared as a draft. A named person reviews it and approves it, and only then is it written. Every change is logged.',
              },
              {
                lead: 'The engine reads only what you connect.',
                text: 'Systems and folders you have not connected are not touched.',
              },
              {
                lead: 'Your data stays where you decide.',
                text: 'On your own premises, or on our inference cloud.',
              },
            ],
          },
        ],
      },
      {
        id: 'systems',
        number: '05',
        title: 'Systems and formats',
        blocks: [{ kind: 'systems' }, { kind: 'closing' }],
      },
      {
        id: 'not-listed',
        number: '06',
        title: 'If your system is not listed',
        blocks: [
          {
            kind: 'p',
            text: 'If it can export to CSV or Excel, the engine can work with it. Tell us what you run and we will show you the engine working on your own data.',
          },
          { kind: 'cta' },
        ],
      },
    ] as readonly { id: string; number: string; title: string; blocks: readonly IntegrationsBlock[] }[],
    /** The demo button: the same booking link as the nav's (founder, third round: every demo button) */
    cta: { label: 'Book a demo', href: BOOKING_URL },
    /** At the foot of the page, Small, muted. Keep it: it is what allows the names to be listed. */
    trademark:
      'All product and company names and logos are trademarks of their respective owners. They are shown to indicate compatibility and do not imply partnership or endorsement.',
  },

  platform: {
    id: 'platform',
    label: { index: '08', text: 'The platform' } as SectionLabelData,
    heading: 'One engine. Every function that depends on the drawing.',
    bands: { inputs: 'Inputs', engine: 'Engine', outcomes: 'Outcomes' },
    inputs: [
      'Engineering drawings',
      'Bills of material',
      'Enquiries, quotations',
      'Purchase history',
      'Quality and production records',
      'Line camera images',
    ],
    engineTitle: ['Drawing intelligence', 'engine'],
    engineVerbs: ['Read', 'Extract', 'Structure', 'Link'],
    outcomes: [
      'Procurement',
      'Estimation and quotation',
      'Cost and rework reduction',
      'Process optimisation',
      'Quality assurance',
    ],
    returnLabel: 'Every decision returns to the engine',
    delivered: { label: 'Delivered', items: ['On-premise', 'Inference cloud', 'WhatsApp'] },
    diagramTitle:
      'Platform diagram: drawings, records and line camera images flow into the Drawing Intelligence Engine, which serves five functions from procurement to quality assurance, and every decision returns to the engine.',
  },

  footer: {
    id: 'contact',
    label: { index: '09', text: 'Start' } as SectionLabelData,
    statement: 'Start with one drawing.',
    body: 'Send us one difficult drawing, or start a two-week pilot on one part family. We will show you what the engine finds.',
    /** The same booking link as the nav's button: the founder's Calendly, in a new tab */
    cta: { label: 'Book a demo', href: BOOKING_URL },
    /** Contact lines: mailto, tel and WhatsApp links (WhatsApp opens in a new tab) */
    email: 'info@utopianautonomy.com',
    phone: { label: '+91 96784 59743', href: 'tel:+919678459743' },
    whatsapp: { label: 'WhatsApp', href: 'https://wa.me/919678459743' },
    /** Offices, set like cells of a title block: a mono label, then the address lines */
    offices: [
      { label: 'India', lines: ['Office 14-L, 6th Floor', 'Navjivan Commercial Premises', 'Mumbai Central, Mumbai 400008'] },
    ],
    visual: {
      key: 'footer-01' as ImageKey,
      alt: 'A gantry crane at an industrial yard, drawn as white blueprint linework on the left and finished steel on the right',
      caption: 'Fig. 01 / Blueprint to metal',
      /** Focal point of the full-bleed background from 768px: a landscape band across the crane */
      objectPosition: '50% 82%',
      /** Focal point below 768px, where the portrait source is cropped at the sides instead */
      objectPositionMobile: '40% 70%',
    },
    wordmark: 'Utopian Autonomy',
    legal: '© 2026 Utopian Autonomy',
    linksLabel: 'Sections',
    links: [
      { label: 'What we do', href: '#what-we-do' },
      { label: 'Architecture', href: '#architecture' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Engine', href: '#engine' },
      { label: 'Machine vision', href: '#vision' },
      { label: 'Deployment', href: '#deployment' },
      { label: 'Integrations', href: '#integrations' },
      { label: 'Platform', href: '#platform' },
    ],
  },
} as const
