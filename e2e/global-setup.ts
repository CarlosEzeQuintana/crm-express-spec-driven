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
    fs.unlinkSync(dbPath);
  }
}
