# Design

Robot Wiki should read like a careful research publication: paper, ink,
hairlines, real data and one quiet accent. This page lists what a change to a
page, component or figure must respect. The tokens live in code; this page
says what they mean.

`npm run check:design-system` holds source to the ladder, the tokens, square
corners, the registered sizes and the one disclosure. The figure checks read
every exported figure. The rest needs eyes: capture a page with
`node scripts/review-page.mjs` and look.

## Identity

- The name is exactly `Robot Wiki`. The descriptor is exactly
  "Citation-first encyclopedia of modern robot learning."
- There is no logo, symbol or mascot. The wordmark is the name set in the
  display face. The one exception is the tab icon (`app/favicon.ico`,
  `app/icon.svg`, `app/apple-icon.png`): the wordmark's R in paper on ink.
- Technical identifiers such as `robot-wiki` stay as they are.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | `#FAFAF8` | page ground |
| `--color-ink` | `#1C1C1A` | text, rules, primary actions, focus |
| `--color-graphite` | `#3F3F3B` | secondary marks |
| `--color-highlight` | `#A3A39E` | light chart tone |
| `--color-concrete` | `#DEDEDB` | lightest chart tone, selection |
| `--color-signal` | `#3B6EA8` | the one accent |
| `--line`, `--line-strong` | ink at 14% and 22% | 1 px hairlines |

- The accent marks the one highlighted series, registration and active
  information paths. It never fills a control.
- `ok`, `warn`, `error` and `destructive` are status colors only and meet
  4.5:1 on paper and white. Green and red mark outcomes, nothing else.
- Values live in `app/globals.css`. `lib/design-tokens.ts` mirrors them for
  the Open Graph renderer and the 3D playground, and a test keeps the two
  equal.

## Type

- DM Sans for display: the article H1 at 400, section heads and the wordmark
  at 600.
- Geist for body and interface text, 16 px on a 1.62 line height.
- Geist Mono for numerals, code and tabular readouts.
- All three load through `next/font`. Tektur is used only by the offline Open
  Graph card renderer and never ships to a page.
- Roles are registered in `data/type-roles.json`.

## Layout

- One top bar: the wordmark on the left; Articles, Now, Market and How robots
  work on the right.
- Every page but the home page and the explainers opens with one masthead
  (`.sheet-masthead`): the title at one height, then the lead 32 px below it.
  Only these name a parent above the title: a guide its domain, a company
  profile the company profiles, a weekly edition Robotics by week. Pages sit on
  `.sheet`, a 960 px column. Only the market pages and the playground, which
  need the room, sit on `.sheet-wide`.
- A section opens with a `.section-h2`, 64 px after what came before.
- Spacing comes from the ladder 4, 8, 12, 16, 24, 32, 48, 64, 96 and 128 px,
  plus nudges of 1 or 2 px. A figure composes the inside of its own drawing.
- Text takes a size registered in `data/type-roles.json`: 16 px to read, 14
  px in tables and navigation, 13 px for heads and notes, 20 px for section
  heads, 24 px for a stat. Emphasis is weight, never another size.
- `.section-h2`, `.section-h3` and `.section-lead` set headings and openings,
  and `.ink-link` sets links, so no page writes its own.

## Articles

A reader should know what the thing is after one paragraph and be able to
check any claim in one click. In order:

1. **Masthead**: the domain, the title, a one-sentence summary, and one muted
   line with the date, reading time and source count.
2. **Lead**: what the thing is, in at most 60 words. No figure comes before it.
3. **First figure**: directly after the lead when one picture shows the
   subject. A photograph if the subject is a machine, a figure if it is an
   idea.
4. **Sections**: each heading states a finding or asks a question. The claim
   comes first, then one proof. The prose says what to look for before a
   figure or table appears, and each one makes a point the text does not.
5. **See also, Linked from, References**: generated, never written by hand.
   One muted line under See also links the companies with a profile that the
   guide names and mentions more than once.

- At wide widths a sticky contents rail; on narrow screens a "Contents"
  disclosure under the masthead.
- Text, figures, photographs and tables share the column's left edge. A
  photograph stops at 512 px, and a table with many columns may step out
  16 px on each side. On a phone they share both edges, with no inset.
- A number a reader will compare goes in a table or chart. A stat strip holds
  at most four numbers that stand alone.

### Tables

- Booktabs: an ink rule above and below, a hairline under the header, no
  vertical rules. Rows that wrap to several lines take a hairline between
  them (`data-row-rules`).
- Heads are 13 px at weight 600 and cells 14 px, or 16 px where a row reads
  as sentences. Text aligns left; a column of numbers aligns right in Geist
  Mono, its head with it. A date is text, 14 px, wherever it appears.
- A row the reader linked to is marked by an ink rule and weight, not a fill.
- A caption that names the table sits above it, in one or two lines. Notes on
  method sit below. A missing value reads "not disclosed" and one that does
  not apply reads "n/a", both muted.
- On a phone, drop to the two columns that matter or stack each row. Sideways
  scrolling is the last resort.

### Sources

- Citations are numbered margin sidenotes that open inline on phones. The
  number follows the claim it supports, not the end of the paragraph.
- A sentence holds the number and the source's label, never the title, the
  byline or a term's definition. A screen reader gets those from text outside
  it (`lib/link-descriptions.ts`), and a copied sentence is the sentence.
- A photograph or paper figure names its creator, source and license.
- A claim made by a company says so in the sentence, not only in the source.

## Weekly edition

An edition says what changed in one week, what it means and what to read. It
is a page of short dated rows, read in three minutes, and it looks like
Robotics now and Recent changes because it is built from the same parts.

1. The page header: the title, one lead sentence that ends on the closing
   date, then links to the previous and next edition.
2. "What changed": three to seven rows, the most important first. A row is the
   date, one sentence on what happened at weight 500, what it means in ink,
   what it does not mean in muted text, one "read next" question that links to
   a guide section, and the source by its host.
3. "What it means": at most three short paragraphs that join the rows. Each
   claim cites the row or a source.
4. "What to read": three to five guides, each a linked title and one sentence
   that says why this week.
5. "Changed in the wiki": the week's rows from Recent changes, in the same
   list.

- At most one figure, in the shared frame, and only when a number moved. No
  cover image, no pull quotes, no counters.
- A week with fewer than three findings says so in the lead and stays short.
- An edition does not change after its week closes, except for a dated
  correction at the foot.
- The index of editions is one dated list, newest first: the date, the linked
  title, one sentence.

## Surfaces and states

- No shadows, gradients, glass, textures, colored panels behind text, rounded
  pills or accent bars.
- Radius is 0 everywhere except 7 px on code blocks.
- Rules are 1 px hairlines. Only a table's top and bottom rules are heavier.
- Primary actions are ink with white text. Links are ink and underlined.
- Selected and current states use ink weight and a 1 px ink rule or
  underline, never a color fill.
- The focus ring is a 1 px ink outline offset 2 px, shown for keyboard
  focus.
- A disclosure is a `Fold`: a chevron, then its label, with a 44 px target.
- An empty result says what was searched and offers the way back. A failure
  says what still works. Loading keeps the space the content will take.
- There is no dark theme. Dark grounds are limited to code, media and the 3D
  playground.

## Figures

Every explanatory figure, scene and tool uses the shared frame in
`components/motion/figure-frame.tsx`, in this order:

1. A header: an optional kicker of at most 6 words, then a headline of at most
   10 words that states what the figure shows. At most two visible controls,
   and a fold labeled exactly "Adjust more" for the rest.
2. The stage: the paper itself, with no card, fill, border or shadow. At rest
   it already shows the point the headline names, with one plain annotation.
3. One caption sentence of at most 25 words that says why the point matters.
4. A fold labeled exactly "How this was made" with the method, sources,
   formulas, caveats and the data.
5. At most one source line.

Rules for the main view:

- No symbols or bare units: no Greek letters, variables, formulas, Hz or ms.
  Gloss them in plain words, or move them into the article or the method
  fold. Percent, currency, dates and everyday lengths and weights are fine.
- The headline and caption are 16 px and the source line 15 px. On the
  stage, controls and readouts are 14 px, labels 12 px and ticks 11 px. Mono
  only for numeric readouts, never for words. At most five labeled ticks per
  axis.
- At 375 px every control is a 44 px touch target, and the headline, the
  controls and the annotated point fit one screen.
- Draw robots, hands, legs and objects so a lay reader recognizes them.
- One concept has one canonical figure. Other pages link to it.
- Charts use the primitives in `components/motion/chart/`.

Color roles come from `motion-tokens.json`. Each role also has a non-color
encoding, so a figure still reads in grayscale:

| Role | Means | Encoding |
| --- | --- | --- |
| state | estimate, belief, the main object | solid stroke |
| measurement | observation, data point | cross or dot markers |
| action | policy output, command | arrows |
| value | reward, cost, score | filled bars or areas |
| constraint | obstacle, error, limit | 45 degree hatch |
| reference | ground truth, target, baseline | dashed line |
| highlight | the thing to look at now | the accent, once per figure |

Uncertainty takes the hue of the thing it belongs to, as a light fill with a
dashed edge. Never hard-code a color, easing or duration in
`components/interactive/` or `components/motion/`: `check-motion-tokens`
fails on it.

## Motion

- One easing curve, `smooth`, and one timing ladder: a beat is 1000 ms, a
  short beat 500 ms, a long beat 2000 ms. Simulation time runs linearly and is
  never eased.
- One idea per beat and one sentence per beat. The reader starts every run;
  nothing autoplays. A guided run lasts 3 to 6 seconds and ends on the
  annotated frame.
- Scenes have play and pause, step, a scrubber whose value text is the
  current caption, and Space, arrow, Home and End keys. Captions are the text
  alternative.
- Under reduced motion, stepping jumps between end states with no tweening.
- Playback pauses when a figure leaves the screen or the tab is hidden.

### Clips

A clip (`<Clip id="..." />`) is for a lesson that needs the whole run: change
over time that no single frame shows. If two stills tell it, draw a figure.

- It sits in the figure frame, with a headline, a caption and "How this was
  made". The poster is the last frame, and it makes the point without playing.
  It covers the player until the first frame is ready, and on a phone the
  browser's controls stay off the picture: the button or a tap plays it.
- It lasts 8 to 30 seconds in three to six beats. Each beat shows one change,
  carries one caption of at most 25 words and holds long enough to read it, at
  most 200 words a minute.
- It uses the figure palette, the seven color roles and the one easing curve.
  No title card, music, logo or camera move that explains nothing.
- It is silent, plays only when the reader asks, and ships captions and a
  transcript that carry the lesson alone.
- It says on the source line whether the run is illustrative, simulated or
  recorded on hardware.
- It renders offline from `motion-clips.json` at 1280 by 720 and stays under
  3 MiB. One clip per article.
- While it runs, the caption line shows the current beat's sentence. Under
  reduced motion the button steps through the still end of each beat, then back
  to the summary.

## Accessibility

- Every control is reachable and operable by keyboard, with a visible label
  and a readout of its current state in text.
- Returning each control to its default restores the default frame.
- Every chart has a text description. Every image has alt text.
- Pages pass axe in the end-to-end tests.

## Images

- Photographs use one 3:2 crop, the figure caption style and a source line
  naming creator, source and license, with a working license link.
- Every image is registered in `data/images.ts` with its legal basis.
- Company marks sit on no plate: a single-ink silhouette of the official
  file, credited on `/credits/`.
