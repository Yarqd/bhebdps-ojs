const {
  Player,
  Warrior,
  Archer,
  Knife,
  Arm,
  play
} = require('..');

let attacker;
let target;

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  attacker = new Warrior(0, 'Ратмир');
  target = new Player(1, 'Лис');
  attacker.getLuck = () => 0.5;
  target.getLuck = () => 0.5;
});

test('движение учитывает направление, скорость и оставшуюся дистанцию', () => {
  attacker.moveLeft(5);
  expect(attacker.position).toBe(-2);
  attacker.moveRight(6);
  expect(attacker.position).toBe(0);
  attacker.move(-1);
  expect(attacker.position).toBe(-1);
  attacker.move(0);
  expect(attacker.position).toBe(-1);
  attacker.moveToEnemy(target);
  expect(attacker.position).toBe(1);
});

test('порог блока и уклонения нужно превысить', () => {
  target.getLuck = () => 0.9;
  expect(target.isAttackBlocked()).toBe(false);
  target.getLuck = () => 0.92;
  expect(target.isAttackBlocked()).toBe(true);
  expect(target.dodged()).toBe(false);
  target.getLuck = () => 0.93;
  expect(target.dodged()).toBe(true);
});

test('блок происходит до уклонения, сломанное оружие сразу заменяется', () => {
  attacker.getLuck = () => 1;
  const dodge = jest.spyOn(attacker, 'dodged');
  const sword = attacker.weapon;
  attacker.takeAttack(500);
  expect(dodge).not.toHaveBeenCalled();
  expect(attacker.life).toBe(120);
  expect(sword.isBroken()).toBe(true);
  expect(attacker.weapon).toBeInstanceOf(Knife);

  attacker.takeAttack(300);
  expect(attacker.weapon).toBeInstanceOf(Arm);
  attacker.takeAttack(5000);
  expect(attacker.weapon.durability).toBe(Infinity);
});

test('уклонение без блока оставляет здоровье и оружие целыми', () => {
  attacker.getLuck = jest.fn().mockReturnValueOnce(0.1).mockReturnValueOnce(1);
  attacker.takeAttack(80);
  expect(attacker.life).toBe(120);
  expect(attacker.weapon.durability).toBe(500);
});

test('дальняя цель не тратит прочность, на границе дальности атака проходит', () => {
  target.position = -2;
  attacker.tryAttack(target);
  expect(target.life).toBe(100);
  expect(attacker.weapon.durability).toBe(500);

  target.position = -1;
  attacker.tryAttack(target);
  expect(target.life).toBe(82.5);
  expect(attacker.weapon.durability).toBe(495);
});

test('износ до расчёта урона может перевести оружие ниже 30%', () => {
  attacker.weapon.durability = 150;
  attacker.tryAttack(target);
  expect(target.life).toBe(100 - (10 + 12.5) * 0.5);
});

test('при поломке в атаке остаётся базовый урон, на следующий ход есть нож', () => {
  attacker.weapon.durability = 1;
  attacker.tryAttack(target);
  expect(target.life).toBe(95);
  expect(attacker.weapon).toBeInstanceOf(Knife);
  expect(attacker.weapon.durability).toBe(300);
});

test('на общей клетке один двойной удар отбрасывает цель вправо', () => {
  target.position = 0;
  const hit = jest.spyOn(target, 'takeAttack');
  attacker.tryAttack(target);
  expect(target.position).toBe(1);
  expect(hit).toHaveBeenCalledTimes(1);
  expect(hit).toHaveBeenCalledWith(35);
  expect(target.life).toBe(65);
});

test('цель с минимумом здоровья выбирается среди живых соперников, при равенстве — первая', () => {
  const other = new Archer(-2, 'Ива');
  attacker.life = 1;
  const players = [
    attacker,
    target,
    other
  ];

  expect(attacker.chooseEnemy(players)).toBe(other);
  target.life = other.life;
  expect(attacker.chooseEnemy(players)).toBe(target);
  target.life = 0;
  expect(attacker.chooseEnemy(players)).toBe(other);
  other.life = 0;
  expect(attacker.chooseEnemy(players)).toBeNull();
});

test('ход сначала сокращает дистанцию и только потом наносит урон', () => {
  target.position = 3;
  attacker.turn([attacker, target]);
  expect(attacker.position).toBe(2);
  expect(target.life).toBe(82.5);
});

test('нельзя бить себя, мёртвых или наносить урон после гибели', () => {
  attacker.turn([attacker]);
  attacker.tryAttack(attacker);
  target.takeDamage(100);
  target.turn([attacker, target]);
  target.tryAttack(attacker);
  attacker.tryAttack(target);
  target.takeAttack(10);
  attacker.takeAttack(0);
  expect(attacker.life).toBe(120);
  expect(attacker.weapon.durability).toBe(500);
  expect(target.position).toBe(1);
});

test('погибший пропускает ход и не попадает в список целей, исходный массив сохранён', () => {
  const third = new Player(1, 'Сокол');
  third.getLuck = () => 0.5;
  third.life = 10;
  target.life = 1;
  const lostTurn = jest.spyOn(target, 'turn');
  const nextTurn = jest.spyOn(third, 'turn');
  const players = [
    attacker,
    target,
    third
  ];

  expect(play(players)).toBe(attacker);
  expect(lostTurn).not.toHaveBeenCalled();
  expect(nextTurn).toHaveBeenCalledWith([attacker, third]);
  expect(players).toHaveLength(3);
  expect(third.isDead()).toBe(true);
});

test('без живых победителя нет, единственный живой побеждает без боя', () => {
  target.life = 0;
  expect(play([])).toBeNull();
  expect(play([target])).toBeNull();
  expect(play([attacker, target])).toBe(attacker);
  expect(play([attacker, attacker])).toBe(attacker);
});

test('при вечных блоках игра останавливается по лимиту раундов', () => {
  attacker.getLuck = () => 1;
  target.getLuck = () => 1;
  const turns = jest.spyOn(target, 'turn');
  expect(play([attacker, target], 3)).toBeNull();
  expect(turns).toHaveBeenCalledTimes(3);
});

test('ручной удар подчиняется обычным правилам, защита не принимает удар издалека', () => {
  target.position = 2;
  target.защита(attacker);
  expect(target.life).toBe(100);

  target.moveLeft(1);
  attacker.удар(target);
  expect(target.life).toBe(82.5);
  expect(attacker.weapon.durability).toBe(495);
});
