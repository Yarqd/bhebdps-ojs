const {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge,
  Arm,
  Sword,
  Bow,
  Staff,
  Axe,
  LongBow,
  StormStaff
} = require('..');

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

test.each`
  Type           | Base       | description     | life   | magic  | speed | attack | agility | luck  | Gear
  ${Player}      | ${Player}  | ${'Игрок'}      | ${100} | ${20}  | ${1}  | ${10}  | ${5}    | ${10} | ${Arm}
  ${Warrior}     | ${Player}  | ${'Воин'}       | ${120} | ${20}  | ${2}  | ${10}  | ${5}    | ${10} | ${Sword}
  ${Archer}      | ${Player}  | ${'Лучник'}     | ${80}  | ${35}  | ${1}  | ${5}   | ${10}   | ${10} | ${Bow}
  ${Mage}        | ${Player}  | ${'Маг'}        | ${70}  | ${100} | ${1}  | ${5}   | ${8}    | ${10} | ${Staff}
  ${Dwarf}       | ${Warrior} | ${'Гном'}       | ${130} | ${20}  | ${2}  | ${15}  | ${5}    | ${20} | ${Axe}
  ${Crossbowman} | ${Archer}  | ${'Арбалетчик'} | ${85}  | ${35}  | ${1}  | ${8}   | ${20}   | ${15} | ${LongBow}
  ${Demiurge}    | ${Mage}    | ${'Демиург'}    | ${80}  | ${120} | ${1}  | ${6}   | ${8}    | ${12} | ${StormStaff}
`('$description — характеристики и класс оружия', ({ Type, Base, Gear, ...stats }) => {
  const player = new Type(-3, 'Астра');

  expect(player).toBeInstanceOf(Base);
  expect(player).toMatchObject(stats);
  expect(player.position).toBe(-3);
  expect(player.name).toBe('Астра');
  expect(player.weapon).toBeInstanceOf(Gear);
});

test('коэффициент удачи учитывает характеристику и может превышать единицу', () => {
  jest.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.99);
  const player = new Player(0, 'Лис');
  expect(player.getLuck()).toBeCloseTo(0.1);
  expect(player.getLuck()).toBeCloseTo(1.09);
});

test('обычный урон обратно пропорционален дистанции и ограничен дальностью', () => {
  const mage = new Mage(0, 'Маг');
  mage.getLuck = () => 0.5;
  expect(mage.getDamage(1)).toBe(6.5);
  expect(mage.getDamage(2)).toBe(3.25);
  expect(mage.getDamage(3)).toBe(0);
  expect(mage.getDamage(0)).toBe(0);
});

test('лучник сильнее на пределе дальности, учитывает износ лука', () => {
  const archer = new Archer(0, 'Ива');
  archer.getLuck = () => 1;
  expect(archer.getDamage(0)).toBe(0);
  expect(archer.getDamage(1)).toBe(5);
  expect(archer.getDamage(3)).toBe(15);
  expect(archer.getDamage(4)).toBe(0);

  archer.weapon.takeDamage(150);
  expect(archer.getDamage(3)).toBe(10);
});

test('при половине здоровья воин ещё не защищён, остаток урона сверх маны снимает ОЗ', () => {
  const warrior = new Warrior(0, 'Воин');
  warrior.getLuck = () => 0.81;
  warrior.takeDamage(60);
  warrior.takeDamage(1);
  expect(warrior.life).toBe(59);
  expect(warrior.magic).toBe(20);

  warrior.takeDamage(5);
  expect(warrior.life).toBe(59);
  expect(warrior.magic).toBe(15);

  warrior.takeDamage(20);
  expect(warrior.magic).toBe(0);
  expect(warrior.life).toBe(54);

  warrior.takeDamage(100);
  expect(warrior.life).toBe(0);
  expect(warrior.isDead()).toBe(true);
});

test('при удаче ровно 0,8 воин тратит здоровье', () => {
  const warrior = new Warrior(0, 'Воин');
  warrior.getLuck = () => 0.8;
  warrior.takeDamage(70);
  warrior.takeDamage(7);
  expect(warrior.life).toBe(43);
  expect(warrior.magic).toBe(20);
});

test('маг тратит 12 маны только при запасе выше половины и положительном уроне', () => {
  const mage = new Mage(0, 'Маг');
  mage.takeDamage(-10);
  mage.takeDamage(10);
  expect(mage.life).toBe(65);
  expect(mage.magic).toBe(88);

  mage.magic = 50;
  mage.takeDamage(10);
  expect(mage.life).toBe(55);
  expect(mage.magic).toBe(50);
});

test('шестой и двенадцатый удары по гному зависят от строгого порога удачи', () => {
  const dwarf = new Dwarf(0, 'Гном');
  dwarf.getLuck = jest.fn().mockReturnValueOnce(0.51).mockReturnValueOnce(0.5);
  dwarf.takeDamage(0);

  for (let i = 0; i < 6; i += 1) {
    dwarf.takeDamage(4);
  }

  expect(dwarf.life).toBe(108);

  for (let i = 0; i < 6; i += 1) {
    dwarf.takeDamage(4);
  }

  expect(dwarf.life).toBe(84);
  expect(dwarf.getLuck).toHaveBeenCalledTimes(2);
});

test('демиург усиливает удар только при наличии маны и удаче выше 0,6', () => {
  const caster = new Demiurge(0, 'Эос');
  caster.getLuck = () => 0.6;
  expect(caster.getDamage(1)).toBeCloseTo(9.6);

  caster.getLuck = () => 1;
  expect(caster.getDamage(2)).toBe(12);
  expect(caster.getDamage(4)).toBe(0);

  caster.magic = 60;
  caster.takeDamage(10);
  expect(caster.life).toBe(70);
  caster.magic = 0;
  expect(caster.getDamage(2)).toBe(8);
});

test('ручное заклинание расходует ману вместо прочности и проверяет дальность', () => {
  const caster = new Mage(0, 'Оникс');
  const target = new Player(3, 'Лис');
  caster.getLuck = () => 1;
  target.getLuck = () => 0.5;
  caster.magic = 12;
  caster.заклинание(target);
  expect(caster.magic).toBe(12);

  target.moveLeft(1);
  caster.заклинание(target);
  expect(caster.magic).toBe(0);
  expect(caster.weapon.durability).toBe(300);
  expect(target.life).toBe(93.5);

  caster.заклинание(target);
  expect(target.life).toBe(93.5);
});
