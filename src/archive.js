import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const archivePath = path.join(projectRoot, 'data', 'uitslagen.csv');

export function parseCsvRow(line) {
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && line[index + 1] === '"' && quoted) {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === ',' && !quoted) {
      cells.push(cell);
      cell = '';
    } else {
      cell += character;
    }
  }
  cells.push(cell);
  return cells;
}

export function parseArchive(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.length > 0);
  return lines.slice(1).flatMap((line) => {
    const [datum, naam, rondeEen, rondeTwee] = parseCsvRow(line);
    const r1 = Number(rondeEen);
    const r2 = Number(rondeTwee);
    if (!datum || !naam || !Number.isFinite(r1) || !Number.isFinite(r2)) return [];
    return [{ datum, naam, r1, r2 }];
  });
}

export async function loadArchive() {
  const csv = await readFile(archivePath, 'utf8');
  return parseArchive(csv);
}
