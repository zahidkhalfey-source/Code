# Allergy Check

A browser diary for people who want to keep food labels and symptom notes together. It highlights words in the information you enter. It cannot establish whether a food is safe or explain what caused a symptom.

## Try it locally

From the repository root with Python 3 installed, run the following command and open [localhost](http://127.0.0.1:8000/) on the same computer.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory allergy-checker
```

1. In settings, select **Milk** and **Sesame**. Leave the name field empty.
2. Open **Lunch → Type it**. Enter **Sample roll** and the fictional ingredients **Flour, whey powder, yeast. May contain sesame.**
3. Check that the preview highlights whey for Milk and separately lists Sesame as a possible trace. Save the item.
4. Add a snack with a name and no ingredients. Check that the app identifies missing information.
5. On the home screen, record an itch score or vomiting entry. Open **Today's report**. The report lists meals, symptom entries and the highest recorded itch score for each of the past seven days.
6. Try **Share report** and cancel at the confirmation prompt. Confirming can open the system share sheet or copy text to the clipboard.

For a phone, host the contents of this folder on a dedicated HTTPS origin. Open the URL in Safari and use **Share → Add to Home Screen**. Load it online before relying on offline access. Manual entries and the app shell can work offline. Product lookup and first use of the optional scanner or image reader need a connection.

## Understanding matches

| Display | What happened | What to check |
| --- | --- | --- |
| Keyword match | A selected term or related word occurred in the name, ingredients or product tags | Check the specific word against the package |
| May contain | A possible trace appeared in text or trace tags | Read the entire precautionary statement |
| Missing ingredients | No ingredient text was available and no match was found | Enter the label manually |
| No keyword match | The supplied text did not match the current list | Check omissions, spelling and the package |
| No selection | No terms were configured | Set the list before reviewing entries |

The matcher uses English word lists and exceptions. For example, it ignores “oat milk” as a Milk match but still flags “cheese” elsewhere in the same list. Unusual spelling, languages, punctuation, ambiguous terms and text recognition errors can cause misses or false alarms. Historical reports use **today’s settings**. Changing the list can change how past entries appear.

## Privacy and limits

- The browser stores settings, food entries, saved images and symptom notes in local storage under `allergyCheck.v1`. There is no app account or automatic cloud backup. On save, the app keeps the latest 90 stored dates. Images can fill storage sooner. Clearing site data removes entries.
- Anyone with access to the browser profile may see the diary. Scripts running on the same origin can access its local storage. Use a dedicated origin, a private device and minimal identifying detail.
- Barcode lookups send the product code to [Open Food Facts](https://world.openfoodfacts.org/). Check the returned product and label before saving. Data is supplied by Open Food Facts contributors under [their usage terms](https://world.openfoodfacts.org/terms-of-use).
- Camera and photo features load html5-qrcode and Tesseract.js from external hosts. Recognition runs in the browser. Downloading scripts and language assets involves network requests. Hosting providers can receive ordinary request metadata.
- Reports may include names, symptom notes, times, foods and selected allergens. Check the recipient and clipboard. A setup link may expose the terms in browser history or messages.
- Use fictional examples in public reports. Never post real diaries, label photos with identifying details, contact information or patient records.

[How to test, contribute and follow development](../docs/maintenance.md)
