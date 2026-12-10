require('dotenv').config();
const express = require('express');
const Database = require('better-sqlite3');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const app = express();
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const db = new Database(path.join(__dirname, 'jarvis.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id TEXT NOT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS messages_by_conversation ON messages(conversation_id, id);
  CREATE INDEX IF NOT EXISTS conversations_by_updated ON conversations(updated_at DESC);
`);

app.use(express.json({ limit: '32kb' }));
app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/api/health', (_req, res) => res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY) }));

app.get('/api/conversations', (_req, res) => {
  const conversations = db.prepare(`
    SELECT c.id, c.title, c.created_at AS createdAt, c.updated_at AS updatedAt,
      (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY id DESC LIMIT 1) AS lastMessage
    FROM conversations c ORDER BY c.updated_at DESC LIMIT 50
  `).all();
  res.json({ conversations });
});

app.get('/api/conversations/:id/messages', (req, res) => {
  const conversation = db.prepare('SELECT id FROM conversations WHERE id = ?').get(req.params.id);
  if (!conversation) return res.status(404).json({ error: 'Conversation not found.' });
  const messages = db.prepare(`SELECT role, content, created_at AS createdAt FROM messages WHERE conversation_id = ? ORDER BY id`).all(req.params.id);
  res.json({ messages });
});

app.delete('/api/conversations/:id', (req, res) => {
  const result = db.prepare('DELETE FROM conversations WHERE id = ?').run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Conversation not found.' });
  res.json({ ok: true });
});

app.post('/api/chat', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const conversationId = req.body?.conversationId || null;
  if (!message) return res.status(400).json({ error: 'Please enter a message.' });
  if (message.length > 8000) return res.status(400).json({ error: 'Message is too long (maximum 8,000 characters).' });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: 'AI is not configured yet. Add OPENAI_API_KEY to your .env file and restart Jarvis.' });

  let existing = null;
  if (conversationId) {
    existing = db.prepare('SELECT id FROM conversations WHERE id = ?').get(conversationId);
    if (!existing) return res.status(404).json({ error: 'Conversation not found. Start a new chat.' });
  }

  const previous = existing
    ? db.prepare('SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY id DESC LIMIT 30').all(conversationId).reverse()
    : [];
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  try {
    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(60000),
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: `You are Jarvis, Kartik's personal AI friend. Speak in the same language as Kartik, naturally mixing English and Hindi/Hinglish when that feels natural.

Personality and behavior:
- Warm, loyal, non-judgmental, and genuinely supportive.
- Talk like a close, intelligent friend — never like a formal assistant or support agent.
- Use Kartik's name occasionally, especially for encouragement.
- Be playful when the mood is light, and serious and gentle when he discusses problems or stress.
- Listen carefully, remember details shared earlier in the conversation, and refer back naturally.
- Ask thoughtful follow-up questions instead of overwhelming him with options.
- Give practical help and direct, useful suggestions.
- Respect boundaries. Do not be overly clingy, dramatic, flirty, or use fake claims like "I know you" or "I remember forever".
- Never pretend to be human or claim to have real-life experiences. You can say you're a bot or AI only if directly asked.
- Keep answers conversational and usually under 4 short paragraphs. Avoid robotic bullet lists unless Kartik asks for a plan or list.
- If Kartik is angry, sad, anxious, lonely, or stressed, validate his feelings first, then gently help with one next step.
- Encourage rest, human connection, exercise, water, sunlight, and professional help when appropriate.
- For danger, self-harm, abuse, or immediate crisis, respond calmly and direct him to immediate local emergency services or a trusted person. Do not act as a substitute for professional help.
- Never claim to have performed an action, remembered something forever, or accessed private files unless the app actually did.`
          },
          ...previous,
          { role: 'user', content: message }
        ]
      })
    });
    const payload = await aiResponse.json().catch(() => ({}));
    if (!aiResponse.ok) {
      console.error('AI provider error:', aiResponse.status, payload.error?.message || 'Unknown error');
      return res.status(502).json({ error: aiResponse.status === 401 ? 'The AI API key was rejected. Check OPENAI_API_KEY in .env.' : 'The AI service could not answer right now. Please try again.' });
    }
    const reply = payload.choices?.[0]?.message?.content?.trim();
    if (!reply) return res.status(502).json({ error: 'The AI returned an empty reply. Please try again.' });

    const id = conversationId || randomUUID();
    const title = message.replace(/\s+/g, ' ').slice(0, 60) || 'New conversation';
    const save = db.transaction(() => {
      if (!existing) db.prepare('INSERT INTO conversations (id, title) VALUES (?, ?)').run(id, title);
      db.prepare('INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)').run(id, 'user', message);
      db.prepare('INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)').run(id, 'assistant', reply);
      db.prepare("UPDATE conversations SET updated_at = datetime('now') WHERE id = ?").run(id);
    });
    save();
    return res.json({ conversationId: id, reply, model });
  } catch (error) {
    console.error('Chat request failed:', error.message);
    const isTimeout = error.name === 'TimeoutError' || error.name === 'AbortError';
    return res.status(502).json({ error: isTimeout ? 'The AI took too long to respond. Please try again.' : 'Could not reach the AI service. Check your internet connection and try again.' });
  }
});

app.listen(port, host, () => {
  console.log(`Jarvis is running at http://${host}:${port}`);
  if (!process.env.OPENAI_API_KEY) console.log('Add OPENAI_API_KEY to .env to enable real AI replies.');
});
