const Player = require('./player');
const {
  Sword,
  Bow,
  Staff,
  Axe,
  LongBow,
  StormStaff
} = require('./weapons');

class Warrior extends Player {
  constructor(position, name, life = 120) {
    super(position, name, life);
    this.description = 'Воин';
    this.speed = 2;
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (damage > 0 && this.life < this.maxLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      const absorbed = Math.min(damage, this.magic);
      this.magic -= absorbed;
      damage -= absorbed;
      this.log(`${this.name} поглощает ${absorbed.toFixed(2)} урона за счёт маны.`);
    }

    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name, life = 80) {
    super(position, name, life, 35);
    this.description = 'Лучник';
    this.attack = 5;
    this.agility = 10;
    this.weapon = new Bow();
  }

  getDamage(distance) {
    if (distance > this.weapon.range || distance <= 0) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() * distance / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name, life = 70, magic = 100) {
    super(position, name, life, magic);
    this.description = 'Маг';
    this.attack = 5;
    this.agility = 8;
    this.weapon = new Staff();
  }

  // В ручном поединке можно провести атаку за ману и сберечь посох.
  заклинание(enemy) {
    if (this.magic >= 12 && this.canAttack(enemy)) {
      this.log(`${this.name} использует заклинание.`);
      const result = enemy.защита(this);
      this.magic -= 12;
      return result;
    }
  }

  takeDamage(damage) {
    if (damage > 0 && this.magic > this.maxMagic / 2) {
      this.log(`${this.name} расходует 12 маны и снижает урон вдвое.`);
      this.magic -= 12;
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name, 130);
    this.description = 'Гном';
    this.attack = 15;
    this.luck = 20;
    this.weapon = new Axe();
    this.hits = 0;
  }

  takeDamage(damage) {
    if (damage <= 0) {
      return;
    }

    this.hits += 1;

    if (this.hits % 6 === 0 && this.getLuck() > 0.5) {
      this.log(`${this.name} смягчает каждый шестой удар. Урон снижен вдвое.`);
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name, 85);
    this.description = 'Арбалетчик';
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.weapon = new LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name, 80, 120);
    this.description = 'Демиург';
    this.attack = 6;
    this.luck = 12;
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    const damage = super.getDamage(distance);

    if (damage > 0 && this.magic > 0 && this.getLuck() > 0.6) {
      this.log(`${this.name} усиливает удар в 1,5 раза.`);
      return damage * 1.5;
    }

    return damage;
  }
}

module.exports = {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
};
