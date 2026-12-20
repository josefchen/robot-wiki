# Robot Wiki

A cited encyclopedia of modern robot learning, written for machine-learning
engineers moving into robotics.

<https://robot-wiki.com>

## What is inside

- **Articles across seven domains** cover manipulation and learned policies, RL
  and sim-to-real, world models, data and hardware, classical foundations,
  frontier problems and adjacent fields.
- **About a hundred interactive figures**, twelve 3D explainers on
  [How robots work](https://robot-wiki.com/how-robots-work/) and a
  [playground](https://robot-wiki.com/playground/) for the SO-101 arm.
- **Sources** for the articles include papers, technical reports, customer
  accounts and dataset cards. The home page counts articles, sources and
  glossary terms from the current edition.
- **A market map** links robotics companies to their sources. The dated
  [robotics overview](https://robot-wiki.com/now/) tracks releases, field
  results and company developments.

## Find a starting point

The [reading paths](https://robot-wiki.com/about/#paths-heading) group lessons on robot learning,
classical robotics and world models. Each path opens with a worked question and
an estimate of the reading time.

## Trace a source

Paste a DOI, arXiv ID, public link or quoted title into [Search](https://robot-wiki.com/search/).
Try [Kalman's 1960 paper](https://robot-wiki.com/search/?q=10.1115%2F1.3662552)
or [NVIDIA's Isaac GR00T repository](https://robot-wiki.com/search/?q=https%3A%2F%2Fgithub.com%2FNVIDIA%2FIsaac-GR00T).
The article title opens its numbered reference. **Read the passage** jumps
to the first use in the text. Exact source lookup covers inline citations
in technical articles. Further reading and company profiles are excluded.

## Compare two installations

[Change the picking schedule](https://robot-wiki.com/data-hardware/industrial-deployment/)
to see what happens when jam clearing takes more labor than the robot saves.
The [site comparison worksheet](https://robot-wiki.com/examples/compare-sites.xlsx)
has a worked packing example and a blank copy. Use totals for the same job
and acceptance rule. Both sheets work offline. Regenerate the file with
`uv run scripts/generate-site-comparison.py`.

## Read a guide as data

For one question, connect an MCP client to `https://robot-wiki.com/api/mcp/`
over Streamable HTTP. The public endpoint needs no key. Choose the command
for your client or paste the URL into a remote MCP connector.

```sh
codex mcp add robot-wiki --url https://robot-wiki.com/api/mcp/
claude mcp add --transport http robot-wiki https://robot-wiki.com/api/mcp/
```

Call `search` with `{"query":"V-JEPA 2 cup goal images"}` and pass a returned
`id` to `fetch`. The result links to the exact passage. In this example the
sources include the trial counts in Table 2 and the goal photos in Figure 14.
Search covers guide sections and the twelve introductory lessons. The two
tools are read-only. Tool logs record the operation and outcome. Keep
private information out of public search queries.

Open [the JEPA guide as JSON](https://robot-wiki.com/agents/world-models/jepa.json)
or use `/agents/{domain}/{slug}.json` for any published guide. The
[complete download](https://robot-wiki.com/agents/guides.json) contains the
same guides in `guides`, with a format version and license.

Each guide gives its review date and sections of text and tables. Interactive
controls and illustrations stay on the website. In a section, `[1]` points
to `sources[0]`. Additional links can lead to the exact table or figure.
An empty list means no sources were extracted for that section. Cite the
section URL, check the original sources and credit Robot Wiki under CC BY 4.0.

## Keep a bibliography

At the end of any guide, select **Download sources** in References.
The CSL JSON file opens in [Zotero](https://www.zotero.org/support/kb/importing_standardized_formats)
through File → Import. Try the [robot deployment bibliography](https://robot-wiki.com/data-hardware/industrial-deployment/references.json).
Records follow the numbered list. A note identifies further reading.
The registry stores bylines as full names, so check family names before
formatting a publication that requires initials or surname sorting.

## Follow a result

[Robotics now](https://robot-wiki.com/now/#what-changed) gives each finding
a date link. For example, [the whiteboard test](https://robot-wiki.com/now/#news-trustintervene-wiping)
links two tables that measure human help differently. The
[worked example](https://robot-wiki.com/frontier/reliability-gap/#operator-queue)
includes a [sample call log](https://robot-wiki.com/examples/operator-queue.csv).

[Download the developments CSV](https://robot-wiki.com/now/developments.csv)
to compare findings, limitations, lesson links and all supporting sources.
Each row represents one development. A primary source can be a company
describing its own product.

RSS readers can follow [research and field results](https://robot-wiki.com/now/feed.xml),
[article updates](https://robot-wiki.com/changes/feed.xml) or
[new articles only](https://robot-wiki.com/feed.xml).

## Run it

Node.js 22 or later.

```sh
npm install
npm run dev      # http://localhost:3200
npm run build    # static site in out/
```

## Layout

```
content/     the articles, in MDX, one folder per domain
data/        sources, glossary, companies, datasets and other registries
components/  pages, interactive figures, explainers, 3D playground
app/         routes
lib/         content pipeline, search, solvers and figure models
scripts/     build steps and checks
```

## Contributing

Corrections with a primary source are the most useful contribution. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code is MIT ([LICENSE](LICENSE)). Articles, glossary definitions and figures
are CC BY 4.0 ([LICENSE-CONTENT](LICENSE-CONTENT)). The SO-101 arm model is
from [TheRobotStudio/SO-ARM100](https://github.com/TheRobotStudio/SO-ARM100),
Apache 2.0.
