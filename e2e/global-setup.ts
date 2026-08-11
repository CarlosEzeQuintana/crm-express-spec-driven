import fs from 'fs';
import path from 'path';

export default function globalSetup() {
  const dbPath = path.join(
    __dirname,
    '..',
    'Customer-Management-ExpressJS-Backend',
    'data',
    'e2e.db'
  );

  if (fs.existsSync(dbPath)) {
    try {
      fs.unlinkSync(dbPath);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'EBUSY') {
        throw err;
      }
    }
  }
}
