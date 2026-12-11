import { appendGameResults, scoreRound, validatePlayerNames } from '/game-core.js';

const questions = [
  [
    { prompt: 'Hoeveel rondes heeft een quizavond?', options: ['1', '2', '3', '4'], correct: '2' },
    { prompt: 'Wat is het maximum per ronde?', options: ['10', '15', '20', '25'], correct: '20' },
    { prompt: 'Vanaf hoeveel punten is een speler geslaagd?', options: ['10', '15', '20', '25'], correct: '20' },
    { prompt: 'Welke medaille begint bij 35 punten?', options: ['Goud', 'Zilver', 'Brons', 'Geen'], correct: 'Goud' },
  ],
  [
    { prompt: 'Hoeveel punten telt een gemiste ronde?', options: ['0', '1', '5', '10'], correct: '0' },
    { prompt: 'Vanaf hoeveel punten krijgt een speler goud?', options: ['30', '32', '35', '40'], correct: '35' },
    { prompt: 'Vanaf hoeveel punten krijgt een speler zilver?', options: ['25', '28', '30', '35'], correct: '30' },
    { prompt: 'Wie wint bij een gelijk totaal?', options: ['Hoogste score in ronde 1', 'Hoogste score in ronde 2', 'Eerste alfabetisch', 'Laagste score'], correct: 'Hoogste score in ronde 2' },
  ],
];

const storageKey = 'quizclub-game-results';
const startForm = document.querySelector('#game-start');
const stage = document.querySelector('#game-stage');
const message = document.querySelector('#game-message');
const resultBody = document.querySelector('#game-results-body');
const clearButton = document.querySelector('#clear-game-results');

function showMessage(text) {
  message.textContent = text;
}

function readSavedResults() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function renderSavedResults(results = readSavedResults()) {
  resultBody.replaceChildren();
  if (results.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.textContent = 'Nog geen resultaten.';
    row.append(cell);
    resultBody.append(row);
    return;
  }

  for (const result of [...results].reverse()) {
    const row = document.createElement('tr');
    const date = new Date(result.playedAt);
    const values = [
      result.name,
      String(result.r1),
      String(result.r2),
      String(result.r1 + result.r2),
      Number.isNaN(date.getTime()) ? '' : date.toLocaleString('nl-BE'),
    ];
    for (const value of values) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    resultBody.append(row);
  }
}

if (startForm && stage && message && resultBody) {
  let players = [];
  let round = 0;
  let playerIndex = 0;
  let questionIndex = 0;
  let answers = [];

  function renderQuestion() {
    const player = players[playerIndex];
    const question = questions[round][questionIndex];
    const card = document.createElement('section');
    card.className = 'game-card';

    const eyebrow = document.createElement('p');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = `Ronde ${round + 1} van 2 · Speler ${playerIndex + 1} van ${players.length}`;
    const heading = document.createElement('h2');
    heading.textContent = `${player.name}: ${question.prompt}`;
    const counter = document.createElement('p');
    counter.textContent = `Vraag ${questionIndex + 1} van ${questions[round].length}`;
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = 'Kies één antwoord';
    fieldset.append(legend);

    question.options.forEach((option, index) => {
      const label = document.createElement('label');
      label.className = 'answer-option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'answer';
      input.id = `answer-${index}`;
      input.value = option;
      const text = document.createElement('span');
      text.textContent = option;
      label.append(input, text);
      fieldset.append(label);
    });

    const next = document.createElement('button');
    next.type = 'button';
    next.textContent = questionIndex === questions[round].length - 1 ? 'Ronde afronden' : 'Volgende vraag';
    next.addEventListener('click', nextQuestion);
    card.append(eyebrow, heading, counter, fieldset, next);
    stage.replaceChildren(card);
  }

  function nextQuestion() {
    const selected = stage.querySelector('input[name="answer"]:checked');
    if (!selected) {
      showMessage('Kies eerst een antwoord.');
      return;
    }
    answers.push(selected.value);
    showMessage('');
    if (questionIndex < questions[round].length - 1) {
      questionIndex += 1;
      renderQuestion();
      return;
    }

    const score = scoreRound(questions[round], answers);
    players[playerIndex][round === 0 ? 'r1' : 'r2'] = score;
    playerIndex += 1;
    questionIndex = 0;
    answers = [];

    if (playerIndex < players.length) {
      renderQuestion();
      return;
    }
    if (round === 0) {
      round = 1;
      playerIndex = 0;
      stage.replaceChildren();
      const card = document.createElement('section');
      card.className = 'game-card';
      const heading = document.createElement('h2');
      heading.textContent = 'Ronde 1 klaar';
      const note = document.createElement('p');
      note.textContent = 'Geef het apparaat door. Daarna begint ronde 2.';
      const next = document.createElement('button');
      next.type = 'button';
      next.textContent = 'Start ronde 2';
      next.addEventListener('click', renderQuestion);
      card.append(heading, note, next);
      stage.append(card);
      return;
    }
    saveResults();
  }

  function saveResults() {
    try {
      const playedAt = new Date().toISOString();
      const saved = appendGameResults(readSavedResults(), players, playedAt);
      window.localStorage.setItem(storageKey, JSON.stringify(saved));
      renderSavedResults(saved);
      const card = document.createElement('section');
      card.className = 'game-card';
      const heading = document.createElement('h2');
      heading.textContent = 'Spel afgelopen';
      const note = document.createElement('p');
      note.textContent = 'De resultaten zijn in deze browser bewaard en staan hieronder.';
      card.append(heading, note);
      stage.replaceChildren(card);
      showMessage('De officiële uitslag van de quizclub is niet gewijzigd.');
    } catch {
      showMessage('Opslaan in deze browser is niet gelukt. De spelresultaten zijn niet bewaard.');
    }
  }

  startForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const names = document.querySelector('#player-names').value
      .split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
    try {
      players = validatePlayerNames(names).map((name) => ({ name, r1: 0, r2: 0 }));
    } catch (error) {
      showMessage(error.message);
      return;
    }
    round = 0;
    playerIndex = 0;
    questionIndex = 0;
    answers = [];
    startForm.hidden = true;
    showMessage('');
    renderQuestion();
  });

  clearButton?.addEventListener('click', () => {
    try {
      window.localStorage.removeItem(storageKey);
      renderSavedResults([]);
      showMessage('De resultaten zijn uit deze browser verwijderd.');
    } catch {
      showMessage('De browser liet het verwijderen niet toe.');
    }
  });

  renderSavedResults();
}
