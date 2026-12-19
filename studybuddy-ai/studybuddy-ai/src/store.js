import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const file = path.join(dir, 'db.json');

export const DEF = () => ({ subjects: [], tasks: [], settings: { hours: 4, session: 50, brk: 10, pref: 'morning' } });

export const db = { data: DEF() };
try { db.data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* first run */ }

export function save() {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(db.data, null, 2));
}
