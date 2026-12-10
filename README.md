# Jarvis — Gemini AI companion

Jarvis is a personal AI chat app powered by Google's Gemini API. It supports long-running conversations, persistent conversation summaries, file uploads, and a local SQLite history.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env
```

Set your private Gemini API key in `.env`:

```env
GEMINI_API_KEY=your_private_key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_MAX_OUTPUT_TOKENS=8192
```

Then start the app and open **http://127.0.0.1:3000**:

```bash
npm start
```

## Long conversations and token limits

Jarvis keeps the complete transcript in SQLite. As a conversation grows, it periodically asks Gemini to compact older turns into a persistent memory summary and sends that summary plus recent messages on later requests. This helps long conversations retain context without sending the entire transcript each time.

There is **no way to provide unlimited tokens**: Gemini imposes model-specific input-context and output limits, and API usage may be subject to quotas, rate limits, and charges. `GEMINI_MAX_OUTPUT_TOKENS` controls the requested maximum reply length, but Gemini may cap it based on the selected model. The current default is 8,192 output tokens. Context compaction preserves key details but is a summary, not a perfect verbatim memory.

## Files

Attach up to five files per message (6 MB each): PNG, JPG/JPEG, WEBP, PDF, TXT, MD, CSV, or JSON. Images are sent to Gemini; PDF/text content is extracted and provided as context. Scanned PDFs may not contain selectable text.

Keep `.env` private and never commit API keys. GitHub Pages serves static files only and cannot run this backend. Before public deployment, configure HTTPS, authentication, rate limiting, persistent storage, and a private server-side API key.
