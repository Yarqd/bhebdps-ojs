const {
  Weapon,
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('..');

test.each`
  Type          | Base      | name             | attack | durability  | range
  ${Arm}        | ${Weapon} | ${'Рука'}        | ${1}   | ${Infinity} | ${1}
  ${Bow}        | ${Weapon} | ${'Лук'}         | ${10}  | ${200}      | ${3}
  ${Sword}      | ${Weapon} | ${'Меч'}         | ${25}  | ${500}      | ${1}
  ${Knife}      | ${Weapon} | ${'Нож'}         | ${5}   | ${300}      | ${1}
  ${Staff}      | ${Weapon} | ${'Посох'}       | ${8}   | ${300}      | ${2}
  ${LongBow}    | ${Bow}    | ${'Длинный лук'} | ${15}  | ${200}      | ${4}
  ${Axe}        | ${Sword}  | ${'Секира'}      | ${27}  | ${800}      | ${1}
  ${StormStaff} | ${Staff}  | ${'Посох Бури'}  | ${10}  | ${300}      | ${3}
`('$name — наследование и параметры', ({ Type, Base, name, attack, durability, range }) => {
  const weapon = new Type();

  expect(weapon).toBeInstanceOf(Base);
  expect(weapon).toMatchObject({
    name,
    attack,
    range,
    durability,
    initDurability: durability
  });
  expect(weapon.getDamage()).toBe(attack);
});

test('ровно 30% дают полный урон, ниже — половину, при поломке — ноль', () => {
  const weapon = new Weapon('Старый меч', 25, 10, 1);
  weapon.takeDamage(7);
  expect(weapon.getDamage()).toBe(25);

  weapon.takeDamage(0.1);
  expect(weapon.getDamage()).toBe(12.5);
  expect(weapon.isBroken()).toBe(false);

  weapon.takeDamage(99);
  expect(weapon.durability).toBe(0);
  expect(weapon.initDurability).toBe(10);
  expect(weapon.isBroken()).toBe(true);
  expect(weapon.getDamage()).toBe(0);
});

test('рука не изнашивается, отрицательный урон не чинит оружие', () => {
  const arm = new Arm();
  arm.takeDamage(Infinity);
  expect(arm.durability).toBe(Infinity);

  const bow = new Bow();
  bow.takeDamage(-20);
  expect(bow.durability).toBe(200);
});
