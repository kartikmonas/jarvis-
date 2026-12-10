# Jarvis — your personal AI friend

Jarvis is a personal chat assistant with a friendly Hinglish-capable AI, file attachments, and local SQLite chat history. The interface uses a familiar modern AI-chat layout while keeping its own Jarvis identity.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env
```

Set `OPENAI_API_KEY` in `.env`, then start:

```bash
npm start
```

Open **http://127.0.0.1:3000**. Do not open `index.html` directly: the chat and upload features require the local server. The database and uploaded files are created under `data/` and stay on this computer.

## File attachments

Attach up to five files per message (6 MB each): PNG, JPG/JPEG, WEBP, PDF, TXT, MD, CSV, or JSON. Images are sent to the configured vision-capable AI model; PDFs and text documents are extracted and included as context. Scanned PDFs may not contain readable text. Files are stored locally in `data/uploads/`, and metadata is saved in SQLite.

Keep `.env` private and never commit API keys. GitHub Pages serves static websites only and cannot run this backend. Before hosting the app on a public server, add authentication, request rate limiting, and protected persistent storage; the default bind address is localhost for personal use.
