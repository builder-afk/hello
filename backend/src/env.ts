import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load backend/.env and root .env regardless of the current working directory
for (const envPath of [
  path.resolve(__dirname, '..', '.env'),
  path.resolve(__dirname, '..', '..', '.env'),
]) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}
