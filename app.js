import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadArchive } from './src/archive.js';
import { renderArchive, renderGamePage, renderHome, renderPlayer } from './src/render.js';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.join(projectRoot, 'data');
const scoreFile = path.join(dataDirectory, 'scores.json');
const staticFiles = new Map([
  ['/style.css', ['public/style.css', 'text/css; charset=utf-8']],
  ['/winter.css', ['public/winter.css', 'text/css; charset=utf-8']],
  ['/game.js', ['public/game.js', 'text/javascript; charset=utf-8']],
  ['/game-core.js', ['public/game-core.js', 'text/javascript; charset=utf-8']],
]);

function send(response, status, contentType, body) {
  response.writeHead(status, {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
  });
  response.end(body);
}

function sendHtml(response, html, status = 200) {
  send(response, status, 'text/html; charset=utf-8', html);
}

async function readJsonFile(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

export function createServer() {
  return http.createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url, 'http://localhost');
      const pathname = requestUrl.pathname;

      if (request.method === 'GET' && pathname === '/') {
        const players = await readJsonFile(scoreFile);
        return sendHtml(response, renderHome(players));
      }

      if (request.method === 'GET' && pathname === '/archief') {
        return sendHtml(response, renderArchive(await loadArchive()));
      }

      if (request.method === 'GET' && pathname === '/speler') {
        const name = requestUrl.searchParams.get('naam') ?? '';
        return sendHtml(response, renderPlayer(name, await loadArchive()));
      }

      if (request.method === 'GET' && pathname === '/spel') {
        return sendHtml(response, renderGamePage(requestUrl.searchParams.get('opgeslagen') === '1'));
      }

      if (request.method === 'GET' && pathname === '/admin/publiceer') {
        const message = process.env.SITE_CODE
          ? 'Publiceren is in dit oefenproject niet gekoppeld aan een externe website.'
          : 'Publiceren is niet ingesteld. De startpagina en het spel werken zonder clubcode.';
        return sendHtml(response, `<!doctype html><html lang="nl"><meta charset="utf-8"><title>Publiceren</title><body><p>${message}</p><p><a href="/">Terug naar de quizclub</a></p></body></html>`, 501);
      }

      if (request.method === 'GET' && staticFiles.has(pathname)) {
        const [relativePath, contentType] = staticFiles.get(pathname);
        const contents = await readFile(path.join(projectRoot, relativePath));
        return send(response, 200, contentType, contents);
      }

      if (!['GET', 'POST'].includes(request.method)) {
        return send(response, 405, 'text/plain; charset=utf-8', 'Methode niet toegestaan.');
      }
      return send(response, 404, 'text/plain; charset=utf-8', 'Niet gevonden.');
    } catch (error) {
      const status = error instanceof SyntaxError ? 400 : 500;
      return send(response, status, 'text/plain; charset=utf-8', status === 400 ? error.message : 'Er ging iets mis.');
    }
  });
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isDirectRun) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, '127.0.0.1', () => {
    console.log(`Quizclub draait op http://localhost:${port}`);
  });
}
