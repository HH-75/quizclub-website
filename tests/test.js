import {
  getAverage,
  getMedal,
  getMostImproved,
  getPassedCount,
  getTotal,
  getWinner,
} from '../stats.js';
import { appendGameResults, scoreRound, validatePlayerNames } from '../public/game-core.js';
import { escapeHtml } from '../src/render.js';

let failures = 0;

function check(name, condition) {
  if (condition) {
    console.log(`OK    ${name}`);
  } else {
    failures += 1;
    console.log(`FOUT  ${name}`);
  }
}

function same(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

const samplePlayers = [
  { name: 'Amira', r1: 14, r2: 17 },
  { name: 'Jonas', r1: 7, r2: 12 },
  { name: 'Noor', r1: 18, r2: 16 },
  { name: 'Lars', r1: 10, r2: 10 },
  { name: 'Fatima', r1: 12, r2: 13 },
  { name: 'Kobe', r1: 6, r2: 3 },
  { name: 'Yusuf', r1: 16, r2: 18 },
  { name: 'Emma', r1: 9, r2: 15 },
  { name: 'Milan', r1: 17, r2: 18 },
  { name: 'Sara', r1: 18, r2: null },
];

check('totaal is ronde 1 plus ronde 2', getTotal(samplePlayers[0]) === 31);
check('een gemiste ronde telt als 0', getTotal(samplePlayers[9]) === 18);
check('een totaal van precies 35 krijgt goud', getMedal(35) === 'goud');
check('zilver begint bij 30 en brons bij 25', getMedal(30) === 'zilver' && getMedal(25) === 'brons');
check('onder 25 punten is er geen medaille', getMedal(24) === '');
check('de hoogste totaalscore wint', getWinner(samplePlayers)?.name === 'Milan');
check('bij gelijk totaal wint de hoogste ronde 2', getWinner(samplePlayers.slice(2, 7))?.name === 'Yusuf');
check('bij gelijke totaalscore en ronde 2 blijft de eerste speler', getWinner([
  { name: 'Eerste', r1: 15, r2: 15 },
  { name: 'Tweede', r1: 15, r2: 15 },
])?.name === 'Eerste');
check('lege spelerslijst heeft geen winnaar', getWinner([]) === null);
check('geslaagden tellen vanaf 20 punten', getPassedCount(samplePlayers) === 7);
check('gemiddelde deelt door het aantal spelers', getAverage(samplePlayers) === 24.9);
check('gemiddelde van 30, 30 en 5 is 65 gedeeld door 3', getAverage([
  { r1: 15, r2: 15 },
  { r1: 12, r2: 18 },
  { r1: 2, r2: 3 },
]) === 65 / 3);
check('lege lijst heeft gemiddelde 0', getAverage([]) === 0);

const improvement = getMostImproved([
  { name: 'Emma', r1: 9, r2: 15 },
  { name: 'Yusuf', r1: 10, r2: 16 },
  { name: 'Kobe', r1: 12, r2: 8 },
]);
check('meest verbeterd vergelijkt ronde 2 met ronde 1', improvement?.player.name === 'Emma' && improvement.improvement === 6);
check('bij gelijke vooruitgang wint de eerste speler', getMostImproved([
  { name: 'Eerste', r1: 4, r2: 9 },
  { name: 'Tweede', r1: 5, r2: 10 },
])?.player.name === 'Eerste');
check('lege lijst heeft geen speler die verbeterde', getMostImproved([]) === null);

const roundQuestions = [
  { correct: 'a' }, { correct: 'b' }, { correct: 'c' }, { correct: 'd' },
];
check('vier goede antwoorden geven 20 punten', scoreRound(roundQuestions, ['a', 'b', 'c', 'd']) === 20);
check('een fout antwoord levert geen punten op', scoreRound(roundQuestions, ['a', 'x', 'c', 'd']) === 15);
check('ontbrekende antwoorden leveren geen punten op', scoreRound(roundQuestions, []) === 0);

const validNames = validatePlayerNames(['Speler 1', 'Speler 2']);
check('spel laat 2 tot 8 unieke namen toe', validNames.length === 2);
check('spelresultaten bewaren een tijdstip en maximaal 100 rijen', appendGameResults([], [
  { name: 'Speler 1', r1: 15, r2: 20 }, { name: 'Speler 2', r1: 10, r2: 5 },
], '2026-12-11T12:00:00.000Z').every((entry) => entry.playedAt === '2026-12-11T12:00:00.000Z'));
check('lokale spelgeschiedenis blijft begrensd tot 100 rijen', appendGameResults(
  Array.from({ length: 100 }, (_, index) => ({ name: `Oud ${index}`, r1: 0, r2: 0, playedAt: '2026-01-01' })),
  [{ name: 'Nieuw', r1: 5, r2: 10 }],
  '2026-12-11T12:00:00.000Z',
).length === 100);
check('spel weigert meer dan 8 spelers', (() => {
  try { validatePlayerNames(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']); return false; }
  catch { return true; }
})());
check('spel weigert dubbele namen', (() => {
  try { validatePlayerNames(['Speler', 'speler']); return false; }
  catch { return true; }
})());
check('spel weigert lege en HTML-namen', (() => {
  try { validatePlayerNames(['', '<b>naam</b>']); return false; }
  catch { return true; }
})());
check('HTML-tekst wordt veilig ge-escaped', escapeHtml(`<b>naam & "score"</b>`) === '&lt;b&gt;naam &amp; &quot;score&quot;&lt;/b&gt;');

if (failures > 0) {
  console.log(`${failures} test(s) FOUT.`);
  process.exitCode = 1;
} else {
  console.log('Alle tests geslaagd.');
}
