# OpenStudy AI

An open-source bilingual (French/English) study workspace.

## Current features
- Study task checklist and quick notes (saved in the browser)
- Flashcard review and custom flashcard creation
- Multiple-choice practice quizzes and custom questions
- PDF upload and in-browser text extraction (PDF.js)
- A local revision sheet generated from extracted sentences and frequent keywords

## Important limitations
- The PDF is processed in the browser; it is not uploaded to an OpenStudy server.
- Scanned/image-only PDFs may not contain extractable text and are not OCR-processed.
- The revision sheet is a lightweight local text analysis, **not an AI-generated summary**.
- A real AI summary requires a server-side API endpoint. Never put a private AI API key in browser JavaScript or commit it to this public repository.

## Run locally
Open `index.html` in a modern browser, or use a local static web server. PDF.js is loaded from a public CDN when a PDF is selected.

## Contributing
Issues and pull requests are welcome. Please test changes in a modern browser and describe any limitations clearly.

## License
MIT (see `LICENSE`).
