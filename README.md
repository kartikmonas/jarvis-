# Jarvis — Gemini personal AI friend

Jarvis uses Google Gemini for real AI replies, local SQLite conversation history, and file attachments.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` in `.env`:

```env
GEMINI_API_KEY=your_private_key
GEMINI_MODEL=gemini-2.5-flash
```

Start Jarvis:

```bash
npm start
```

Open **http://127.0.0.1:3000**.

## Files

The app supports PNG, JPG/JPEG, WEBP, PDF, TXT, MD, CSV, and JSON files, up to five files and 6 MB each. Images and PDFs are processed by the Gemini API; text from PDFs and text documents is extracted locally before being sent as context.

Keep `.env` private and never commit API keys. For public online deployment, run the Node server behind HTTPS, add authentication, persistent storage, and rate limits, and keep the Gemini key only in server environment variables.
