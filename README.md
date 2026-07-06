# Geberit Experience Center - PDF Generator

Sito statico che genera un PDF personalizzato usando `assets/template.pdf` come sfondo e `template.json` come mappa dei campi.

## Avvio locale

Per evitare problemi di sicurezza del browser con `fetch`, aprire la cartella tramite un piccolo server locale:

```bash
python3 -m http.server 8000
```

Poi aprire:

```text
http://localhost:8000
```

## File principali

- `index.html`: landing page e form.
- `styles.css`: grafica della landing.
- `app.js`: generazione PDF con pdf-lib.
- `template.json`: coordinate PDF e impostazioni campi.
- `assets/template.pdf`: sfondo vuoto.

## Modifica coordinate

Le coordinate sono espresse in punti PDF, con origine in basso a sinistra.
