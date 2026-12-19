import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from './src/engine.js';
import { chat } from './src/agent.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// wrap a handler: run it, then return the fresh app state (or an error)
const h = (fn) => (req, res) => {
  try { const out = fn(req); res.json(out ?? E.view()); }
  catch (e) { res.status(400).json({ error: e.message }); }
};

app.get('/api/state', h(() => E.view()));
app.post('/api/subjects', h((r) => { E.addSubject(r.body); E.plan(); }));
app.delete('/api/subjects/:id', h((r) => { E.deleteSubject(r.params.id); E.plan(); }));
app.post('/api/scores', h((r) => { E.addScore(r.body.subject, r.body.topic || 'General', r.body.score); E.plan(); }));
app.put('/api/settings', h((r) => { E.updateSettings(r.body); E.plan(); }));
app.post('/api/plan', h(() => { E.plan(); }));
app.patch('/api/tasks/:id', h((r) => { E.setTask(r.params.id, r.body.status); }));
app.post('/api/demo', h(() => { E.demo(); }));
app.post('/api/reset', h(() => { E.reset(); }));

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) throw new Error('Message is required');
    res.json({ ...(await chat(message, history)), state: E.view() });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`StudyBuddy AI running at http://localhost:${port}`));
