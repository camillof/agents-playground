import fs from 'fs';
import path from 'path';

export function loadPrompt(promptPath: string): string {
  const fullPath = path.join(process.cwd(), promptPath);
  return fs.readFileSync(fullPath, 'utf-8');
}
