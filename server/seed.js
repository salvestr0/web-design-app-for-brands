import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here, 'data', 'karyakita.db');
for (const suffix of ['', '-wal', '-shm']) {
  const target = file + suffix;
  if (fs.existsSync(target)) fs.unlinkSync(target);
}
await import('./db.js');
console.log('KaryaKita demo database seeded.');
