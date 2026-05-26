import fs from 'fs';
import path from 'path';
import { AppData } from './types';
import { DATA_FILE } from './constants';

const dataPath = path.join(process.cwd(), DATA_FILE);

export function loadData(): AppData {
  try {
    if (fs.existsSync(dataPath)) {
      return JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
    }
  } catch {
    /* corrupt file, start fresh */
  }
  return { personas: [], posts: [] };
}

export function saveData(data: AppData): void {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf-8');
}
