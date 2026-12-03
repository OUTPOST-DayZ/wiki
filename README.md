# OUTPOST Wiki

Public documentation for OUTPOST DayZ server mods — installation, configuration, changelogs.
Published with GitHub Pages on every push to `main`.

```bash
python3 build.py            # docs/ -> site/
python3 build.py --serve    # preview at http://localhost:8000/
```

- `docs/<page>.md` — English, `docs/<page>.ru.md` — Russian (`/ru/…`).
- `docs/mods/<mod>.md` — one page per mod; start from `docs/_templates/mod.md`.
- `theme/` — page template, styles, search. No dependencies: Python 3 standard library only.

Mod sources live in private repositories and are not published here.
