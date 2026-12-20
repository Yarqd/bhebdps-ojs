const {
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge,
  play
} = require('../index');

// Один генератор на бой позволяет повторить и расстановку, и все броски удачи.
function createRandom(seed) {
  // Разносим близкие номера боёв, чтобы их первые броски не совпадали.
  let state = Math.imul(seed, 2654435761) >>> 0;

  return function () {
    state = (1664525 * state + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function createPlayers() {
  return [
    new Warrior(0, 'Ратмир'),
    new Archer(3, 'Ива'),
    new Mage(6, 'Оникс'),
    new Dwarf(9, 'Борей'),
    new Crossbowman(12, 'Веста'),
    new Demiurge(15, 'Эос')
  ];
}

function prepareBattle(seed, log, names) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) {
    throw new RangeError('Номер боя должен быть целым числом от 0 до 4294967295.');
  }

  const random = createRandom(seed);
  const players = createPlayers().filter(player => !names || names.includes(player.name));

  // В каждом шестом бою один и тот же класс получает первый ход.
  const order = seed % players.length;
  players.push(...players.splice(0, order));
  const positions = players.map(player => player.position);

  log(`Бой №${seed} · порядок ходов`);

  for (const player of players) {
    const index = Math.floor(random() * positions.length);
    [player.position] = positions.splice(index, 1);
    player.random = random;
    player.log = log;
    log(`[${player.position}] ${player.name} · ${player.description} · ${player.life} ОЗ · ${player.weapon.name}`);
  }

  return players;
}

function runBattle(seed, log = console.log) {
  return play(prepareBattle(seed, log));
}

function runTournament(count, firstSeed = 0) {
  if (!Number.isInteger(count) || count < 1 || count > 10000) {
    throw new RangeError('Количество боёв должно быть целым числом от 1 до 10000.');
  }

  const wins = new Map(createPlayers().map(player => [player.description, 0]));
  let draws = 0;

  for (let i = 0; i < count; i += 1) {
    const winner = runBattle(firstSeed + i, () => {});

    if (winner) {
      const title = winner.description;
      wins.set(title, wins.get(title) + 1);
    } else {
      draws += 1;
    }
  }

  return { wins, draws };
}

module.exports = {
  createPlayers,
  prepareBattle,
  runBattle,
  runTournament
};
