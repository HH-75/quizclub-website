function roundValue(value) {
  return Number.isFinite(value) ? value : 0;
}

export function getTotal(player) {
  return roundValue(player?.r1) + roundValue(player?.r2);
}

export function getMedal(total) {
  if (!Number.isFinite(total)) return '';
  if (total >= 35) return 'goud';
  if (total >= 30) return 'zilver';
  if (total >= 25) return 'brons';
  return '';
}

export function getWinner(players) {
  if (!Array.isArray(players) || players.length === 0) return null;

  let winner = players[0];
  for (let index = 1; index < players.length; index += 1) {
    const candidate = players[index];
    const candidateTotal = getTotal(candidate);
    const winnerTotal = getTotal(winner);
    const candidateRoundTwo = roundValue(candidate?.r2);
    const winnerRoundTwo = roundValue(winner?.r2);

    if (candidateTotal > winnerTotal ||
        (candidateTotal === winnerTotal && candidateRoundTwo > winnerRoundTwo)) {
      winner = candidate;
    }
  }
  return winner;
}

export function getPassedCount(players) {
  if (!Array.isArray(players)) return 0;
  return players.filter((player) => getTotal(player) >= 20).length;
}

export function getAverage(players) {
  if (!Array.isArray(players) || players.length === 0) return 0;
  const total = players.reduce((sum, player) => sum + getTotal(player), 0);
  return total / players.length;
}

export function getMostImproved(players) {
  if (!Array.isArray(players) || players.length === 0) return null;

  let best = players[0];
  let bestImprovement = roundValue(best?.r2) - roundValue(best?.r1);
  for (let index = 1; index < players.length; index += 1) {
    const player = players[index];
    const improvement = roundValue(player?.r2) - roundValue(player?.r1);
    // Keep the first player in the list when improvements are tied.
    if (improvement > bestImprovement) {
      best = player;
      bestImprovement = improvement;
    }
  }
  return { player: best, improvement: bestImprovement };
}
