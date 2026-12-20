function* getTurns(players, maxRounds = 10000) {
  let survivors = [...new Set(players)].filter(player => !player.isDead());

  for (let round = 1; round <= maxRounds && survivors.length > 1; round += 1) {
    survivors[0].log(`\nРаунд ${round} · в бою ${survivors.length}`);

    // Обновляем состав после удара, сохраняя исходную очередь ходов раунда.
    for (const player of survivors) {
      if (player.isDead()) {
        continue;
      }

      yield {
        player,
        survivors,
        round
      };
      survivors = survivors.filter(fighter => !fighter.isDead());

      if (survivors.length === 1) {
        break;
      }
    }
  }

  if (survivors.length === 1) {
    const [winner] = survivors;
    winner.log(`\nПобедитель — ${winner.name} (${winner.description}), ${winner.life.toFixed(2)} ОЗ.`);
    return winner;
  }

  if (survivors.length > 1) {
    survivors[0].log('Лимит раундов исчерпан. Ничья.');
  }

  return null;
}

// Консоль проходит очередь сразу, браузер ждёт анимацию или команду игрока.
function play(players, maxRounds) {
  const turns = getTurns(players, maxRounds);
  let step = turns.next();

  while (!step.done) {
    const { player, survivors } = step.value;
    player.turn(survivors);
    step = turns.next();
  }

  return step.value;
}

module.exports = play;
module.exports.getTurns = getTurns;
