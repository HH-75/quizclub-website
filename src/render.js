import { getAverage, getMedal, getMostImproved, getPassedCount, getTotal, getWinner } from '../stats.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function page(title, content, scripts = []) {
  const scriptTags = scripts.map((src) => `<script type="module" src="${src}"></script>`).join('');
  return `<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/winter.css">
</head>
<body>
  <nav aria-label="Hoofdnavigatie">
    <a href="/">Laatste quizavond</a>
    <a href="/archief">Archief</a>
    <a href="/spel">Quizspel</a>
  </nav>
  <main>${content}</main>
  <footer>© 2026 Dimatri Godunov. Distributed under the MIT License.</footer>
  ${scriptTags}
</body>
</html>`;
}

function roundScore(value) {
  return Number.isFinite(value) ? value : 0;
}

export function renderHome(players) {
  const winner = getWinner(players);
  const mostImproved = getMostImproved(players);
  const rows = players.map((player) => {
    const total = getTotal(player);
    const r1 = roundScore(player.r1);
    const r2 = roundScore(player.r2);
    const medal = getMedal(total);
    return `<tr class="${total >= 20 ? 'groen' : 'rood'}">
      <td>${escapeHtml(player.naam)}</td><td>${r1}</td><td>${r2}</td><td>${total}</td><td>${medal}</td>
    </tr>`;
  }).join('');

  const winnerText = winner
    ? `Winnaar: ${escapeHtml(winner.naam)} (${getTotal(winner)})`
    : 'Nog geen winnaar';
  const improvementText = mostImproved
    ? `${escapeHtml(mostImproved.player.naam)} (${mostImproved.improvement >= 0 ? '+' : ''}${mostImproved.improvement})`
    : 'Nog geen spelers';
  const content = `<h1>Quizavond december</h1>
    <table><thead><tr><th>Naam</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th><th>Medaille</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <section class="summary" aria-label="Uitslag">
      <p class="winnaar">${winnerText}</p>
      <p>Geslaagd: ${getPassedCount(players)} van ${players.length}</p>
      <p>Gemiddelde: ${getAverage(players).toFixed(1)}</p>
      <p><strong>Meest verbeterd:</strong> ${improvementText}</p>
    </section>`;
  return page('Quizavond december', content);
}

export function renderArchive(archive) {
  const totals = new Map();
  for (const result of archive) {
    const player = totals.get(result.naam) ?? { avonden: 0, goud: 0 };
    player.avonden += 1;
    if (getMedal(getTotal(result)) === 'goud') player.goud += 1;
    totals.set(result.naam, player);
  }
  const rows = [...totals.entries()].sort(([first], [second]) => first.localeCompare(second, 'nl'))
    .map(([name, player]) => `<tr><td><a href="/speler?naam=${encodeURIComponent(name)}">${escapeHtml(name)}</a></td><td>${player.avonden}</td><td>${player.goud}</td></tr>`)
    .join('');
  return page('Archief', `<h1>Archief sinds 2017</h1>
    <table><thead><tr><th>Speler</th><th>Quizavonden</th><th>Goud</th></tr></thead><tbody>${rows}</tbody></table>`);
}

export function renderPlayer(name, archive) {
  const playerResults = archive.filter((result) => result.naam === name);
  const rows = playerResults.map((result) => `<tr><td>${escapeHtml(result.datum)}</td><td>${result.r1}</td><td>${result.r2}</td><td>${getTotal(result)}</td></tr>`).join('');
  return page('Speler', `<h1>Resultaten van ${escapeHtml(name)}</h1>
    <table><thead><tr><th>Datum</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th></tr></thead><tbody>${rows}</tbody></table>`);
}

export function renderGamePage(saved = false) {
  const message = saved ? '<p class="notice" role="status">De resultaten zijn bewaard in deze browser.</p>' : '';
  const content = `<h1>Quizspel</h1>
    <p>Speel met 2 tot en met 8 spelers op één computer. Elke speler speelt twee rondes met vier vragen. Een goed antwoord is 5 punten; elke ronde is maximaal 20 punten.</p>
    <p>Gebruik bijnamen. De resultaten blijven in de lokale opslag van deze browser en worden niet naar de server gestuurd.</p>
    ${message}
    <section id="game-app" aria-live="polite">
      <form id="game-start">
        <label for="player-names">Spelersnamen, één per regel</label>
        <textarea id="player-names" name="names" rows="4" required placeholder="Amira&#10;Yusuf"></textarea>
        <button type="submit">Start spel</button>
      </form>
      <div id="game-stage"></div>
      <p id="game-message" class="notice" role="status"></p>
    </section>
    <h2>Spelresultaten in deze browser</h2>
    <button id="clear-game-results" type="button">Wis spelresultaten</button>
    <table id="game-results"><thead><tr><th>Speler</th><th>Ronde 1</th><th>Ronde 2</th><th>Totaal</th><th>Gespeeld op</th></tr></thead><tbody id="game-results-body"><tr><td colspan="5">Nog geen resultaten.</td></tr></tbody></table>`;
  return page('Quizspel', content, ['/game.js']);
}
