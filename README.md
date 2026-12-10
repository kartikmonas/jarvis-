# Jarvis — personal AI chatbot

Jarvis is a personal chat assistant with real AI replies and a local SQLite database. Chat history stays in `jarvis.sqlite` on the computer running the server.

## Run it locally

1. Install Node.js 20 or newer.
2. In this repository folder, install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and add your OpenAI API key. Keep `.env` private; it is ignored by Git.
4. Start Jarvis:

   ```bash
   npm start
   ```

5. Open **http://127.0.0.1:3000**. Do not open `index.html` directly; the chatbot needs the server API.

You can change `OPENAI_MODEL` in `.env`. API usage may incur provider charges. The SQLite database is created automatically on first run.

## Important hosting note

GitHub Pages only serves static files; it cannot run this Node server or safely store an AI API key. For private personal use, run Jarvis locally. If you later deploy it to a server, add authentication and persistent disk storage before exposing it to the internet. Never put an AI provider key in browser code or commit it to GitHub.
