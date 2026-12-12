# Contributing to Clean Research

Thank you for helping. These are the contributions that are most useful.

## Report a journal that is wrongly flagged, or one that is missing

Open an issue with the "Journal list correction" template. Include:

- the journal title exactly as Google Scholar shows it,
- which category flags it (or should flag it),
- a public source that supports the change, such as one of the databases linked in the README.

Changes to the lists need a public source. Personal experience with a journal is not enough on its own.

The Beall-based list is generated from the Stop Predatory Journals data and is not edited by hand. If an entry there is wrong, report it upstream as well; titles that are too generic to match safely can be added to `SKIP_JOURNALS` in `tools/build_lists.py`.

## Add or improve a translation

Interface strings live in `src/i18n.js`. Copy the `en` block, translate the values and add the language name to `NAMES`. Keep the `{placeholders}` unchanged. Missing keys fall back to English.

## Change the code

There is no build step. Open `demo/index.html` in a browser to try the panel without Google Scholar, and load the repository folder as an unpacked extension to test it on a real profile.

Please keep to the project's principles: no network requests, no data collection, and every filter can be switched off.
