# Jarvis — your personal AI friend

Jarvis is a private personal chatbot that behaves like a supportive friend, remembers context inside each conversation, and stores conversation history locally in SQLite.

## Run it locally

```bash
npm install
cp .env.example .env
```

Add your private API key to `.env`:

```env
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
```

Then start it:

```bash
npm start
```

Open **http://127.0.0.1:3000**.

## Personal friend behavior

The chatbot is prompted to:

- reply naturally in the user's language
- mix English and Hinglish when appropriate
- be warm, playful, practical, and non-judgmental
- keep up with the last 30 messages in the current conversation
- respond gently during stress or difficult moments
- avoid pretending to have real human feelings or experiences

Keep `.env` private. Never commit API keys to GitHub. Jarvis is an AI companion and should not replace a real friend or professional support.
