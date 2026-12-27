# Contributing

Every claim traces to a primary source that says it: a paper, official
documentation, a dataset card or a first-party report. An unpublished value is
"not disclosed", one that does not apply is "n/a". Never guess.

## Report or fix an error

Open a [content correction](https://github.com/josefchen/robot-wiki/issues/new?template=content-correction.yml)
with the page URL and a primary source that shows the right value. To fix it
yourself, edit the article in `content/<domain>/<slug>.mdx` and open a pull
request that names the source.

## Connect a finding to a lesson

Start with the public record. Find what the authors counted and who or what
they left out. If a post leads to a paper, check the relevant table, appendix
and version. For a company pilot, separate the measured work from any plan
to expand it. Use the `reported` source type for secondhand evidence.

In `data/now.ts`, give the result a stable `id`. Preserve it through edits
and moves into the archive. Link every source needed to support the claim.
Use `reading` when a specific passage teaches the reader how to check or
apply it. Label the link with the question that passage answers. A shared
keyword alone is a poor reason to link.

The date link, CSV and research feed read the same record. For a substantial
guide change, write one note per article per UTC day in `data/updates.ts`.
Article corrections retain their original publication date. Run
`npm test -- tests/unit/development-exports.test.ts` and check the date link
from a fresh browser tab.

## Add a source

Add an entry to `data/citations.ts` (or the file for that domain in
`data/citation-additions/`) with an id, title, authors, year, venue and URL
checked against the source itself. Cite it in prose with `<Cite id="..." />`.
An unknown id fails the build.

## Add or edit an article

Articles are MDX in `content/<domain>/`, listed in `data/modules.ts`. Write
plainly, in American English, with no hype and no dashes as punctuation. Wrap
jargon in `<Term id="..." />` and give new terms a cited definition in
`data/glossary.ts`. Set a term's `guide` only when that guide's first sentence
names the exact term. Each article cites at least 30 distinct sources.
References, backlinks, reading time and "See also" are generated; set only
`seeAlso` in the front matter.

Keep it short. An article opens with what the thing is in at most 60 words
and stays under 1,000 prose words. Put each claim first with one proof, and
link sources through `<Cite>`, not inline. The build enforces this.

## Add a figure

Figures live in `components/interactive/` and follow [docs/design.md](docs/design.md).
Give each one a lazy entry in `components/mdx/lazy-mounts.tsx`, a text
description in `lib/chart-descriptions.ts` and a test in `tests/component/`.

## Checks

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run validate:content`
before a pull request. [docs/release-gate.md](docs/release-gate.md) lists the rest.
Code is contributed under MIT, content under CC BY 4.0.
