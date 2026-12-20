const Match = require('../src/match');
const { runBattle } = require('../src/arena');

test.each([0, 42, 7594])('пошаговый бой №%i совпадает с консольным до каждого сообщения', seed => {
  const match = new Match(seed);
  const messages = [];
  const winner = runBattle(seed, message => messages.push(message));
  const initial = match.snapshot();
  expect(match.winner).toBeNull();

  while (match.current) {
    match.act();
  }

  expect(match.log).toEqual(messages);
  expect(match.winner.life).toBe(winner.life);
  expect(match.winner.name).toBe(winner.name);
  expect(initial.every(hero => hero.life === hero.maxLife)).toBe(true);
  const stats = [...match.stats.values()];
  expect(stats.reduce((sum, item) => sum + item.kills, 0)).toBe(5);
  const total = initial.reduce((sum, hero) => sum + hero.life, 0);
  expect(stats.reduce((sum, item) => sum + item.damage, 0)).toBeCloseTo(total - winner.life);
});

test('нельзя начать в одиночку, выбрать себя или вызвать магию за воина', () => {
  expect(() => new Match(1, ['Борей'])).toThrow(RangeError);
  const match = new Match(0, ['Ратмир', 'Борей']);
  expect(() => match.act('Ратмир')).toThrow(RangeError);
  expect(() => match.act('Борей', true)).toThrow(RangeError);
  expect(match.current.player.name).toBe('Ратмир');
});

test('ручной ход мага учитывает дальность, ману и сохранение оружия', () => {
  const match = new Match(0, ['Оникс', 'Эос']);
  const mage = match.current.player;
  const enemy = match.players[1];
  mage.position = 2;
  enemy.position = 5;
  enemy.getLuck = () => 0.1;
  const action = match.act('Эос', true);
  expect(action.spell).toBe(true);
  expect(action.result).toBe('hit');
  expect(mage.position).toBe(3);
  expect(mage.magic).toBe(88);
  expect(mage.weapon.durability).toBe(300);
  expect(action.before[0].magic).toBe(100);
  expect(action.after[0].magic).toBe(88);
  enemy.magic = 11;
  expect(() => match.act('Оникс', true)).toThrow(RangeError);
});

test('лучник стреляет с места и отступает от цели в обе стороны', () => {
  const match = new Match(0, ['Ива', 'Оникс']);
  const [archer, mage] = match.players;
  archer.position = 2;
  mage.position = 5;
  archer.getLuck = mage.getLuck = () => 0.5;
  const shot = match.act('Оникс', false, 'hold');
  expect(shot.damage).toBeCloseTo(3.75);
  expect(archer.position).toBe(2);

  match.act('Ива', false, 'retreat');
  expect(mage.position).toBe(6);
  match.act('Оникс', false, 'retreat');
  expect(archer.position).toBe(1);
});
