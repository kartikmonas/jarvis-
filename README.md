# Jarvis — OpenRouter + Gemini AI companion

Jarvis uses OpenRouter to call Gemini models, with local SQLite chat history, long-conversation memory, and file uploads.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env
```

Add your private OpenRouter API key to `.env`:

```env
OPENROUTER_API_KEY=your_private_key
OPENROUTER_MODEL=google/gemini-2.5-flash
OPENROUTER_MAX_OUTPUT_TOKENS=8192
```

Create/manage the key in your OpenRouter account. Never paste the real key into chat, frontend code, or a public GitHub commit. Keep it only in the untracked `.env` file or your deployment's server-side secret settings.

Start Jarvis and open **http://127.0.0.1:3000**:

```bash
npm start
```

## Model choices

`OPENROUTER_MODEL` is an OpenRouter model ID. The default is `google/gemini-2.5-flash`; use another Gemini model ID available to your OpenRouter account if needed. OpenRouter routes requests to the selected provider/model. Availability, model capabilities, context windows, pricing, quotas, and rate limits depend on that model and provider.

## Long conversations and token limits

The full transcript stays in SQLite. Older messages are periodically compressed into a persistent summary; recent turns and the summary are sent as context. This helps long conversations continue, but summaries are not verbatim recall. There are no unlimited tokens: the selected model/provider imposes input/output limits, and OpenRouter account credits or rate limits may apply. `OPENROUTER_MAX_OUTPUT_TOKENS` sets the requested reply cap (default 8192), but the provider/model can enforce a lower maximum.

## Files

Attach up to five files per message (6 MB each): PNG, JPG/JPEG, WEBP, PDF, TXT, MD, CSV, or JSON. Images are sent as OpenRouter multimodal image content; PDFs and text files are extracted and sent as text. The selected model must support image input to analyze images. Scanned PDFs may not contain selectable text.

GitHub Pages only serves static files and cannot run this backend. Before public deployment, configure HTTPS, authentication, rate limiting, persistent storage, and a private server-side API key.
