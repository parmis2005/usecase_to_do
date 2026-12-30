import { neon } from '@neondatabase/serverless';

const schema = `CREATE TABLE IF NOT EXISTS todos (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Todo',
  priority TEXT NOT NULL DEFAULT 'Mittel',
  assignee TEXT DEFAULT 'PS',
  due DATE,
  project TEXT NOT NULL DEFAULT 'Hauptprojekt',
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
)`;

function db() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL fehlt. Verbinde zuerst Neon mit dem Vercel-Projekt.');
  return neon(process.env.DATABASE_URL);
}

const normalize = row => ({ ...row, due: row.due ? String(row.due).slice(0, 10) : '' });

export default async function handler(req, res) {
  try {
    const sql = db();
    await sql.query(schema);
    await sql.query(`ALTER TABLE todos ADD COLUMN IF NOT EXISTS project TEXT NOT NULL DEFAULT 'Hauptprojekt'`);
    await sql.query(`ALTER TABLE todos ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE`);
    if (req.method === 'GET') {
      const rows = await sql`SELECT id, title, description, status, priority, assignee, due, project, archived FROM todos ORDER BY created_at ASC`;
      return res.status(200).json(rows.map(normalize));
    }
    if (req.method === 'POST') {
      const { title, description = '', status = 'Todo', priority = 'Mittel', assignee = 'P', due = '', project = 'Hauptprojekt', archived = false } = req.body || {};
      if (!title?.trim()) return res.status(400).json({ error: 'Titel ist erforderlich.' });
      const [row] = await sql`INSERT INTO todos (title, description, status, priority, assignee, due, project, archived) VALUES (${title.trim()}, ${description}, ${status}, ${priority}, ${assignee}, ${due || null}, ${project}, ${archived}) RETURNING id, title, description, status, priority, assignee, due, project, archived`;
      return res.status(201).json(normalize(row));
    }
    if (req.method === 'PUT') {
      const { id, title, description = '', status, priority, assignee, due = '', project = 'Hauptprojekt', archived = false } = req.body || {};
      const [row] = await sql`UPDATE todos SET title=${title.trim()}, description=${description}, status=${status}, priority=${priority}, assignee=${assignee}, due=${due || null}, project=${project}, archived=${archived}, updated_at=NOW() WHERE id=${id} RETURNING id, title, description, status, priority, assignee, due, project, archived`;
      return row ? res.status(200).json(normalize(row)) : res.status(404).json({ error: 'Todo nicht gefunden.' });
    }
    if (req.method === 'DELETE') {
      await sql`DELETE FROM todos WHERE id=${req.query.id}`;
      return res.status(204).end();
    }
    res.setHeader('Allow', 'GET, POST, PUT, DELETE');
    return res.status(405).json({ error: 'Methode nicht erlaubt.' });
  } catch (error) {
    console.error('Todos API:', error);
    return res.status(500).json({ error: error.message || 'Datenbankfehler.' });
  }
}
