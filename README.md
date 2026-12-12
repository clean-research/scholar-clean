<p align="center">
  <img src="docs/logo.png" alt="Clean Research: open tools for transparent research" width="460">
</p>

# Scholar Clean

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25132465.svg)](https://doi.org/10.5281/zenodo.25132465)

**Beta.** A Chrome extension that flags papers in questionable journals on any Google Scholar profile and recomputes the profile's metrics without them. It is the first tool from [Clean Research](https://github.com/clean-research), an open initiative for transparent research.

![Scholar Clean panel on a demo profile](docs/screenshot.png)

*Screenshot of the bundled demo page: the profile is fictitious and the quartiles are illustrative.*

## What it does

On a Google Scholar profile, Scholar Clean adds a panel above the list of papers with:

- **Metrics with and without the excluded papers**: papers, citations, h-index and i10-index.
- **A pie chart** with the share of papers in questionable journals, for all years or one year at a time.
- **A Trust-index** (0–100) that drops as more of the profile depends on those journals.
- **A quartile bar** (Q1–Q4) for the papers that are not excluded, if you load the SCImago data.
- **A badge on each excluded paper** in the list, or the option to hide those papers.

It works in English, Spanish, Portuguese, French, German, Italian and Chinese. By default it follows the language of the Scholar page; you can pick another from the panel or the toolbar popup.

## Install

1. Download this repository (**Code → Download ZIP**, then unzip) or clone it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the repository folder (the one that contains `manifest.json`).
4. Open or reload a Google Scholar profile.

It also works in other Chromium browsers such as Edge and Brave.

## Which journals are excluded

Each category can be switched on or off under **Options** in the panel.

| Category | Default | How a paper is matched |
| --- | --- | --- |
| MDPI | on | About 200 MDPI journal titles |
| Hindawi | on | A partial list of Hindawi journal titles |
| Beall-based list | on | 1,299 standalone journal titles from [Stop Predatory Journals](https://github.com/stop-predatory-journals/stop-predatory-journals.github.io), a community rebuild of Beall's list |
| Other flagged journals | on | Titles discontinued by Scopus or widely reported as predatory or hijacked, plus name patterns typical of SCIRP, IOSR and similar outlets |
| Frontiers | off | Titles starting with "Frontiers in" |
| Own list | — | Journal names you type in, one per line; end a line with `*` to match by prefix |

Matching is by journal title, as Google Scholar displays it. If you load the SCImago CSV (see below), papers are also matched by the journal's publisher, including the 1,149 publishers on the Stop Predatory Journals list.

### Lists and databases

The bundled lists are a starting point. These are the sources they draw on, and others worth checking by hand:

- [Stop Predatory Journals](https://github.com/stop-predatory-journals/stop-predatory-journals.github.io): bundled with the extension (MIT License).
- [Beall's List](https://beallslist.net/): archive of Jeffrey Beall's original list, with later additions.
- [Kscien non-recommended journals](https://kscien.org/about-non-recommended-journals-lists/)
- [Retraction Watch Hijacked Journal Checker](https://retractionwatch.com/the-retraction-watch-hijacked-journal-checker/)
- [Cabells Predatory Reports](https://cabells.com/solutions/predatory-reports): subscription database.
- [Scopus source list](https://www.elsevier.com/products/scopus/content): includes the titles Scopus has discontinued.
- [Norwegian Register for Scientific Journals](https://kanalregister.hkdir.no/)
- [DOAJ](https://doaj.org/) and [Think. Check. Submit.](https://thinkchecksubmit.org/): an allowlist and a checklist, for the opposite question.

## The Trust-index

```
Trust-index = 100 × (papers not excluded ÷ all papers) × (h-index without excluded ÷ h-index of all papers)
```

- The first factor lowers the score for every paper in an excluded journal.
- The second factor lowers it further when those papers are the ones holding up the h-index.

A profile with 20% of its papers excluded, whose h-index falls from 22 to 17 without them, scores 100 × 0.80 × 0.77 ≈ 62. The panel shows the score in green from 80, yellow from 60 to 79 and red below 60.

The Trust-index is an experimental indicator made for this extension. It is not an established bibliometric measure.

## Quartiles (optional)

The SCImago data is not bundled with the extension, so the quartile bar needs one manual step:

1. Open [scimagojr.com/journalrank.php](https://www.scimagojr.com/journalrank.php) and click **Download data**.
2. In the panel, open **Options** and load the CSV file.

The file is stored in the browser and is used for every profile afterwards.

## Limitations

- Metrics are computed on the papers loaded in the page. Scholar shows 20 at first, so Scholar Clean loads the rest automatically when a profile opens. You can turn this off under **Options** and use the **load all** link instead.
- Title matching can miss journals and can produce false positives, mainly for journals with generic one-word names.
- The Beall-based list is a snapshot from 2022 and earlier, and Beall's original list was itself contested. Treat every category as a filter you choose to apply, not as a ruling.
- Google can change the markup of Scholar pages at any time, which would break the panel until the extension is updated.

## Privacy

Scholar Clean makes no network requests and collects no data. It reads the profile page you have open, and stores your settings and the optional SCImago file in Chrome's extension storage. The full policy is in [PRIVACY.md](PRIVACY.md).

## Development

There is no build step. The repository root is the extension.

```
manifest.json
_locales/            extension name and description for the browser, per language
icons/
src/
  content.js         the panel (runs on Scholar profile pages)
  journals.js        journal lists and classification
  i18n.js            interface strings and the list of linked databases
  lists/             generated Beall-based list and its license
  popup.*            toolbar popup
demo/                offline demo page with a fictitious profile
store/               Chrome Web Store listing: texts, screenshots and promo tile
tools/               scripts that regenerate the list and the icons, and build the store ZIP
```

- **Try changes without Scholar**: open `demo/index.html` in a browser. Add `?hl=es` (or `pt`, `fr`, `de`, `it`, `zh`) to the address to switch language.
- **Add a language**: copy the `en` block in `src/i18n.js`, translate the values and add the language name to `NAMES`. Missing keys fall back to English. For the name and description Chrome shows, add a folder under `_locales/`.
- **Edit the lists**: the MDPI, Hindawi and "other" lists are plain text at the top of `src/journals.js`.
- **Update the Beall-based list**: download `journals.csv` and `publishers.csv` from the `_data` folder of the Stop Predatory Journals repository, then run `python3 tools/build_lists.py journals.csv publishers.csv`.
- **Redraw the icons**: `python3 tools/make_icons.py` (needs Pillow). It also redraws the logo and the store promo tile.
- **Build the Chrome Web Store package**: `python3 tools/package.py` writes `dist/scholar-clean-<version>.zip` with only the files the extension needs. The listing texts are in [store/listing.md](store/listing.md).

## About Clean Research

Clean Research publishes free, open-source tools that show where research is published and how much a profile depends on questionable journals. Every tool follows the same principles:

- **Open.** The code and the journal lists are public and MIT-licensed, so anyone can check why a paper is flagged.
- **Private.** The tools run in your browser, make no network requests and collect no data.
- **Adjustable.** Every list is a filter you can switch off, and you can add your own.
- **Clear about limits.** A flag is a third-party opinion or a heuristic, not a verdict on a paper or its authors.

## How to cite

Every release is archived on Zenodo:

> Clean Research. (2026). Scholar Clean: Google Scholar metrics without questionable journals. Zenodo. https://doi.org/10.5281/zenodo.25132465

That DOI always resolves to the latest version. To cite one version, use its own DOI; version 1.3.0 is [10.5281/zenodo.25132466](https://doi.org/10.5281/zenodo.25132466). You can also use **Cite this repository** in the sidebar of the GitHub page, which reads [CITATION.cff](CITATION.cff).

## Contributing

Corrections to the lists, translations and code are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Disclaimer

The lists used here are third-party opinions and heuristics. Being flagged says nothing about the quality of an individual paper or the integrity of its authors, and many researchers have published sound work in journals on these lists. Do not use this extension as the only basis for hiring, promotion or funding decisions.

Scholar Clean is not affiliated with Google, SCImago or any of the organizations listed above.

## License

[MIT](LICENSE). The bundled Stop Predatory Journals list is also under the MIT License; see [src/lists/LICENSE-stop-predatory-journals.txt](src/lists/LICENSE-stop-predatory-journals.txt).
