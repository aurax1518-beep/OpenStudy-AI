# OpenStudy AI

A bilingual (French/English) study workspace.

## Features
- Study checklist and quick notes (stored in the browser)
- Flashcards and custom flashcard creation
- Multiple-choice quizzes and custom questions
- PDF upload and text extraction in the browser with PDF.js
- AI-generated PDF revision sheets and an AI course-question assistant (requires a separately deployed backend)

## Enable the AI service

The website is static on GitHub Pages. **Never put an OpenAI API key in `app.js`, GitHub, or any browser code.** This repository includes a Cloudflare Worker backend that keeps the key in a server-side secret.

1. Create a Cloudflare Worker and paste the contents of `cloudflare/worker.js` into its editor.
2. In the Worker settings, add a secret named `OPENAI_API_KEY` containing your API key. Do not share or commit this key.
3. Deploy the Worker and copy its public Worker URL (for example, `https://your-worker.your-subdomain.workers.dev`).
4. In `app.js`, set `OPENSTUDY_AI_ENDPOINT` to that URL.
5. Commit the change to GitHub. GitHub Pages will publish the update.

The Worker only allows requests from this project's GitHub Pages origin. It limits request size and asks the model not to invent details. The AI provider may charge for API usage; check the provider's current pricing and account rules before enabling it. Keep usage limits in mind and do not share the Worker URL as a private credential.

## Privacy and limitations
- PDF text is extracted in the browser, then sent to the configured AI service only when the user clicks the AI summary button. Do not upload confidential or sensitive documents.
- The AI service provider processes the text according to its applicable terms and privacy policy.
- Scanned PDFs need OCR and are not currently supported.
- Without a deployed Worker and configured secret, the AI features remain unavailable; the local study tools still work.

## Run locally
Open `index.html` in a modern browser or use a local static web server.

## Contributing
Issues and pull requests are welcome. Please test changes and document limitations.

## License
MIT (see `LICENSE`).
