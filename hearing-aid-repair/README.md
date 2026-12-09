# Hearing Aid Repair Checker

Offline, single-file tool: open `index.html` in any browser (no internet needed).

- Type a model (e.g. `audeo p90r`, `genesis 24`) and pick it from the list.
- Shows whether the aid is likely still repairable, the estimated last repair date,
  warranty status (from the fitting date) and the in/out-of-warranty repair price.
- **Settings**: support years and warranty length per manufacturer, repair prices per
  technology level, extra models (Coselgi, AudioNova) as CSV, export/import to share.
- Per model family you can enter the manufacturer's official last-repair month, which
  overrides the estimate.

## Updating the model list
Edit the families in `tools/build_data.py`, then run `python3 tools/build_data.py`.
That rewrites `data/models.json` and `index.html` (built from `src/template.html`).
`data/models_draft.csv` holds the research notes and sources' confidence levels.
