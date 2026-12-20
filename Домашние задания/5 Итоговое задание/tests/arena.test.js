const { runBattle, runTournament } = require('../src/arena');

test('повтор по номеру воспроизводит весь журнал и победителя', () => {
  const first = [];
  const second = [];
  const winner = runBattle(42, message => first.push(message));
  const replay = runBattle(42, message => second.push(message));

  expect(first).toEqual(second);
  expect(first.at(-1)).toContain(winner.name);
  expect(replay.name).toBe(winner.name);
  expect(replay.life).toBe(winner.life);
  expect(replay).not.toBe(winner);
});

test('статистика турнира совпадает с результатами отдельных боёв', () => {
  const { wins, draws } = runTournament(24, 35);
  expect(draws).toBe(0);
  expect(wins.size).toBe(6);

  for (let seed = 35; seed < 59; seed += 1) {
    const winner = runBattle(seed, () => {});
    expect(winner.life).toBeGreaterThan(0);
    expect(Number.isFinite(winner.life)).toBe(true);
    wins.set(winner.description, wins.get(winner.description) - 1);
  }

  expect([...wins.values()].every(total => total === 0)).toBe(true);
});

test('проверка границ номера и размера турнира', () => {
  expect(() => runBattle(-1)).toThrow(RangeError);
  expect(() => runBattle(4294967296)).toThrow(RangeError);
  expect(() => runTournament(1.5)).toThrow(RangeError);
  expect(() => runTournament(10001)).toThrow(RangeError);
  expect(() => runTournament(0)).toThrow(RangeError);
});

test('в турнирной таблице учитывается ничья', () => {
  jest.isolateModules(() => {
    jest.spyOn(require('..'), 'play').mockReturnValue(null);
    const arena = require('../src/arena');
    expect(arena.runTournament(1).draws).toBe(1);
  });
});

function runCommand(file, ...args) {
  const previous = process.argv;
  process.argv = ['node', file, ...args];

  try {
    jest.isolateModules(() => require(file));
  } finally {
    process.argv = previous;
  }
}

test('запуск демонстрации с номером и без него печатает журнал', () => {
  const output = jest.spyOn(console, 'log').mockImplementation(() => {});
  runCommand('../demo', '42');
  expect(output).toHaveBeenCalledWith(expect.stringContaining('Бой №42'));
  expect(output).toHaveBeenLastCalledWith(expect.stringContaining('Победитель'));

  jest.spyOn(Date, 'now').mockReturnValue(123);
  runCommand('../demo');
  expect(output).toHaveBeenCalledWith(expect.stringContaining('Бой №123'));
});

test('запуск турнира выводит таблицу всех классов в порядке убывания побед', () => {
  const output = jest.spyOn(console, 'log').mockImplementation(() => {});
  const table = jest.spyOn(console, 'table').mockImplementation(() => {});
  runCommand('../tournament', '12', '101');
  expect(output).toHaveBeenCalledWith(expect.stringContaining('№101–112'));
  const [ranking] = table.mock.calls[0];
  const wins = ranking.map(row => row.Победы);
  expect(wins).toHaveLength(6);
  expect(wins).toEqual([...wins].sort((first, second) => second - first));
  expect(wins.reduce((sum, total) => sum + total, 0)).toBe(12);

  runCommand('../tournament');
  expect(output).toHaveBeenCalledWith(expect.stringContaining('№0–119'));
});
