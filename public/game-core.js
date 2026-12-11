export function scoreRound(questions, answers) {
  if (!Array.isArray(questions) || !Array.isArray(answers)) return 0;
  const correct = questions.reduce((count, question, index) => {
    return count + (answers[index] === question.correct ? 1 : 0);
  }, 0);
  return Math.min(20, correct * 5);
}

export function validatePlayerNames(names) {
  if (!Array.isArray(names) || names.length < 2 || names.length > 8) {
    throw new Error('Voeg 2 tot en met 8 spelers toe.');
  }
  const cleaned = names.map((value) => typeof value === 'string' ? value.trim() : '');
  if (cleaned.some((name) => !name || name.length > 30 || /[\u0000-\u001f<>]/.test(name))) {
    throw new Error('Elke naam moet 1 tot 30 gewone tekens bevatten.');
  }
  const uniqueNames = new Set(cleaned.map((name) => name.toLocaleLowerCase('nl')));
  if (uniqueNames.size !== cleaned.length) throw new Error('Gebruik voor elke speler een unieke naam.');
  return cleaned;
}

export function appendGameResults(existing, players, playedAt) {
  if (!Array.isArray(existing)) return players.map((player) => ({ ...player, playedAt }));
  return [...existing, ...players.map((player) => ({ ...player, playedAt }))].slice(-100);
}
