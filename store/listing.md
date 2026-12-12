# Chrome Web Store listing

Everything that is entered in the Chrome Web Store Developer Dashboard for Scholar Clean. The name and the summary come from `_locales/` inside the package; the rest is typed or uploaded by hand.

## Package

Run `python3 tools/package.py` and upload `dist/scholar-clean-<version>.zip`.

## Store listing

| Field | Value |
| --- | --- |
| Name | Scholar Clean *(from the package)* |
| Summary | Flags questionable journals on Google Scholar profiles and recomputes citations, h-index and a Trust-index without them. *(from the package)* |
| Category | Tools |
| Language | English (the package also carries Spanish, Portuguese, French, German, Italian and Chinese) |
| Store icon | `icons/icon128.png` |
| Screenshots (1280×800) | `store/screenshot-1-panel.png` to `store/screenshot-5-spanish.png` |
| Small promo tile (440×280) | `store/promo-small-440x280.png` |
| Homepage URL | https://github.com/clean-research/scholar-clean |
| Support URL | https://github.com/clean-research/scholar-clean/issues |
| Mature content | No |

The screenshots show the bundled demo page. The profile is fictitious and the quartiles are illustrative, as the banner in each screenshot says.

### Detailed description (English)

```
Scholar Clean shows how much of a Google Scholar profile depends on questionable journals.

Open any Google Scholar profile and a panel appears above the list of papers with:

• Metrics with and without the excluded papers: papers, citations, h-index and i10-index.
• A pie chart with the share of papers in questionable journals, for all years or one year at a time.
• A Trust-index (0–100) that drops as more of the profile depends on those journals.
• A badge on each excluded paper, or the option to hide those papers.
• A quartile bar (Q1–Q4) for the remaining papers, if you load the SCImago data yourself.

WHICH JOURNALS ARE EXCLUDED
You choose. Each list is a filter you can switch on or off:
• MDPI journals
• Hindawi journals
• A Beall-based list of journals and publishers (Stop Predatory Journals, a snapshot from 2022 and earlier)
• Other flagged journals, such as titles discontinued by Scopus
• Frontiers journals (off by default)
You can also add your own list of journals.

THE TRUST-INDEX
Trust-index = 100 × (papers not excluded ÷ all papers) × (h-index without excluded ÷ h-index of all papers).
It is an experimental indicator made for this extension, not an established bibliometric measure.

PRIVACY
Scholar Clean makes no network requests and collects no data. Everything is computed in your browser from the profile page you have open.

LANGUAGES
English, Spanish, Portuguese, French, German, Italian and Chinese.

LIMITS YOU SHOULD KNOW
• This is a beta.
• Journals are matched by title, which can miss journals and can produce false positives.
• The lists are third-party opinions and heuristics. Being flagged says nothing about the quality of an individual paper or the integrity of its authors. Do not use this extension as the only basis for hiring, promotion or funding decisions.

OPEN SOURCE
The code and the lists are public and MIT-licensed: https://github.com/clean-research/scholar-clean

Scholar Clean is a Clean Research project. It is not affiliated with Google, SCImago or any journal database.
```

### Detailed description (Spanish)

```
Scholar Clean muestra cuánto depende un perfil de Google Scholar de revistas cuestionables.

Abre cualquier perfil de Google Scholar y aparece un panel sobre la lista de artículos con:

• Métricas con y sin los artículos excluidos: artículos, citas, índice h e índice i10.
• Un gráfico de pastel con el porcentaje de artículos en revistas cuestionables, para todos los años o año por año.
• Un Trust-index (0–100) que baja cuanto más depende el perfil de esas revistas.
• Una etiqueta en cada artículo excluido, o la opción de ocultarlos.
• Una barra de cuartiles (Q1–Q4) para los artículos restantes, si cargas tú los datos de SCImago.

QUÉ REVISTAS SE EXCLUYEN
Tú decides. Cada lista es un filtro que puedes activar o desactivar:
• Revistas de MDPI
• Revistas de Hindawi
• Una lista basada en la de Beall, con revistas y editoriales (Stop Predatory Journals, datos de 2022 y anteriores)
• Otras revistas señaladas, como los títulos que Scopus dejó de indexar
• Revistas de Frontiers (desactivado por defecto)
También puedes añadir tu propia lista de revistas.

EL TRUST-INDEX
Trust-index = 100 × (artículos no excluidos ÷ todos los artículos) × (índice h sin excluidos ÷ índice h de todos los artículos).
Es un indicador experimental creado para esta extensión, no una medida bibliométrica establecida.

PRIVACIDAD
Scholar Clean no hace peticiones de red ni recoge datos. Todo se calcula en tu navegador a partir del perfil que tienes abierto.

IDIOMAS
Inglés, español, portugués, francés, alemán, italiano y chino.

LÍMITES QUE CONVIENE CONOCER
• Es una versión beta.
• Las revistas se identifican por su título, lo que puede dejar revistas sin detectar y producir falsos positivos.
• Las listas son opiniones de terceros y heurísticas. Que un artículo esté señalado no dice nada sobre su calidad ni sobre la integridad de sus autores. No uses esta extensión como único criterio en decisiones de contratación, promoción o financiación.

CÓDIGO ABIERTO
El código y las listas son públicos, con licencia MIT: https://github.com/clean-research/scholar-clean

Scholar Clean es un proyecto de Clean Research. No está afiliado a Google, SCImago ni a ninguna base de datos de revistas.
```

## Privacy practices

**Single purpose**

```
Scholar Clean has one purpose: on Google Scholar profile pages, it marks the papers published in journals from the lists the user selects, and shows the profile's metrics with and without those papers.
```

**Permission justifications**

| Permission | Justification |
| --- | --- |
| `storage` | Saves the user's settings: which journal lists are switched on, the user's own list of journals, the interface language and the display options. |
| `unlimitedStorage` | The user can import the SCImago journal ranking file (about 30,000 journals) to see quartiles. The parsed data is kept in local extension storage so it does not have to be imported again on every profile. |
| Host permission (content script on `scholar.google.*/citations`) | The content script runs only on Google Scholar profile pages. It reads the papers shown in the page to compute the panel, and adds the panel and the badges to the page. Each country domain is listed because match patterns cannot use a wildcard for the top-level domain. |

**Remote code**: No, the extension does not use remote code. All JavaScript is inside the package.

**Data usage**: the extension collects none of the data types listed in the form. Tick the three certifications:

- The data is not sold or transferred to third parties, outside of the approved use cases.
- The data is not used or transferred for purposes unrelated to the item's single purpose.
- The data is not used or transferred to determine creditworthiness or for lending purposes.

**Privacy policy URL**: https://github.com/clean-research/scholar-clean/blob/main/PRIVACY.md

## Distribution

| Field | Value |
| --- | --- |
| Payments | Free of charge |
| Visibility | Public |
| Regions | All regions |

## Notes for the reviewer

```
No account is needed. Open any public Google Scholar profile (search for an author on scholar.google.com and click the author's name). The panel appears above the list of papers. The extension makes no network requests.
```

## Before submitting a new version

1. Raise `version` in `manifest.json`.
2. Load the folder as an unpacked extension and check the panel on a real Google Scholar profile.
3. Run `python3 tools/package.py` and upload the new ZIP.
