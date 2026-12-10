# Jarvis — OpenRouter Gemini AI

Personal AI chatbot using Gemini through OpenRouter, with private password-protected chat history, file uploads, and SQLite-backed long-chat memory.

## Deploy online with Render

1. Push this repository to GitHub and sign in to [Render](https://render.com).
2. In Render, choose **New → Blueprint** and select this repository. Render reads `render.yaml` to create the Node web service and persistent disk.
3. Set the secret environment variables when prompted:
   - `OPENROUTER_API_KEY`: your private OpenRouter key.
   - `APP_PASSWORD`: choose a strong, unique password of at least 16 characters. The site asks for this before loading private chats.
4. Deploy and open the `onrender.com` URL Render provides. The free/static GitHub Pages site cannot run this backend.

The Blueprint mounts persistent storage at `/opt/render/project/src/data` for SQLite and uploads. Render persistent disks may require a paid plan; check current Render pricing. Without persistent storage, local SQLite/uploads can be lost when an instance restarts or redeploys.

## Local development

Requires Node.js 20+:

```bash
npm install
cp .env.example .env
```

Set `OPENROUTER_API_KEY` and `APP_PASSWORD` in `.env`, then run `npm start` and open **http://127.0.0.1:3000**. Keep the `.env` file private; it is ignored by Git.

## Limits and safety

OpenRouter model availability, supported inputs, context/output limits, quotas, and costs are set by the selected model/provider. `OPENROUTER_MAX_OUTPUT_TOKENS` only requests a maximum. File uploads support up to five PNG/JPG/WEBP/PDF/TXT/MD/CSV/JSON files, 6 MB each. Use HTTPS in production; the Render URL provides HTTPS. Do not commit provider keys or app passwords.
