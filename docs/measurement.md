# Which visits turn into research?

Use [Search Console](https://search.google.com/search-console) for search impressions, clicks and ranking. Use [Google Analytics](https://analytics.google.com/) for the journeys of readers who allow analytics cookies. Use the project's Vercel Web Analytics tab to check aggregate traffic separately. Each product counts a different population.

## Weekly review

Compare the last 28 complete days with the preceding 28. Exclude the dates before the events went live. Record the counts next to each rate. Check each major channel separately before treating a change in the mix of visitors as a change in a lesson.

| Decision | Measure | What to inspect |
| --- | --- | --- |
| Which lesson earns a recommendation? | Sessions with a source opening, a successful section or result copy or a research download request divided by sessions that viewed a guide | In Explore, filter to guide sessions. Break down by landing page and session source / medium. Count sessions once even if several events fire. |
| Does a news item lead to reading? | Sessions reaching a linked guide from Robotics now divided by sessions viewing Robotics now | Check the landing section, then look for an evidence action in that session. |
| Is search getting in the way? | Sessions with an empty result divided by sessions viewing Search | Check errors separately. A reader can recover with another query. Test common study and company names by hand. |

No page asks readers to opt in. Google Analytics stays off until a reader allows it on the [privacy page](https://robot-wiki.com/privacy/), so expect very few sessions and do not read trends from them. A click cannot establish a completed download, learning or adoption. Before expanding a lesson, watch someone apply it to a fresh example.

## Event definitions

- `source_open` counts a link to an external source in guide text, references or a news row.
- `section_copied` and `result_copied` count successful clipboard writes for section links and worked results respectively. A failed copy that shows a selectable link adds nothing.
- `figure_used` counts the first slider change, selection or player control in an educational figure on the current page. Opening a method or scrolling past a diagram adds nothing.
- `references_requested`, `worksheet_requested`, `call_log_requested` and `developments_requested` count requests for those resources. Bookmarks, feeds and downloads outside the site can bypass these events.
- `news_to_guide` and `search_result_open` count a navigation. On a full page load, a short-lived tab marker records the action and public destination path until arrival. Other tabs and links that stay on the page count the click.
- `search_source_open` counts a source link in Search. `search_no_results` counts a settled empty search after 1.5 seconds. `search_error` covers an index failure. Neither includes the search text.

In GA4, check [Realtime and key events](https://support.google.com/analytics/answer/9267568) first. Consider marking worksheet and reference requests as key events. Use [Explore](https://support.google.com/analytics/answer/9327974) to compare paths. A [Search Console link](https://support.google.com/analytics/answer/10737381) requires access to both properties.

## Compare distribution channels

Give each channel a distinct source. Keep the landing page and example constant. Compare qualified sessions per 100 landing sessions and the underlying counts. Without a count of impressions on each platform, this cannot establish click-through rate.

- [X example](https://robot-wiki.com/data-hardware/industrial-deployment/?utm_source=x&utm_medium=social&utm_campaign=payback)
- [LinkedIn example](https://robot-wiki.com/data-hardware/industrial-deployment/?utm_source=linkedin&utm_medium=social&utm_campaign=payback)
- [Newsletter example](https://robot-wiki.com/data-hardware/industrial-deployment/?utm_source=newsletter&utm_medium=email&utm_campaign=payback)

Only campaign codes listed in `lib/reader-analytics.ts` pass through. Keep identifiers, search terms and unreviewed campaign text out of links.

## PostHog

Use a dedicated Robot Wiki project. Set `POSTHOG_PROJECT_TOKEN` to its publishable
`phc_` token and `POSTHOG_REGION` to `us` or `eu` in the production build
environment, then redeploy. Leave both unset for Google alone. Never add a
personal API key to this website. Preview and development builds send nothing.

The [Capture API](https://posthog.com/docs/api/capture) receives `$pageview` and
the same 13 explicit actions as GA4 after consent to both providers. Filter by
`properties.$host = 'robot-wiki.com'`. Group by `distinct_id` to count browser
tab sessions, which expire after 30 minutes of inactivity. Use the first
page view for campaign attribution. A guide page has `wiki_guide = true`.
A tab ID cannot measure returning people. Keep these figures separate from
GA4 sessions, search clicks and Vercel traffic.

On launch, confirm one allowed Privacy page view in the project's Activity
feed. Check the project, hostname, path and event timestamp. A successful
HTTP request alone confirms transport only. Exclude QA visits from reporting.
Check for fresh consent on a browser with a previous Google-only opt-in.
Decline should stop both tools and clear the tab ID and Google cookies.

## Verify a release

Only production mounts measurement. On a fresh visit, check that no banner, Google tag or Google cookies appear. Allow from Privacy and verify one page view per route. Repeat with a search, a hash link and an unknown campaign value. Inspect both the query and body of collection requests. The private text must be absent. Withdraw consent, reload and check the cookies and requests again.

The Google tag runs in a separate empty document because the stream's automatic site search can read the host page's query even when the reported address has been cleaned. Keep that document empty. Changes to the stream's enhanced measurement settings warrant repeating the test.
