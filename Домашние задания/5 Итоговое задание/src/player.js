const { Arm, Knife } = require('./weapons');

class Player {
  constructor(position, name, life = 100, magic = 20) {
    this.position = position;
    this.name = name;
    this.description = 'Игрок';
    this.weapon = new Arm();

    this.life = life;
    this.maxLife = life;
    this.magic = magic;
    this.maxMagic = magic;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;

    this.random = () => Math.random();
    this.log = message => console.log(message);
  }

  getLuck() {
    return (this.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range || distance <= 0) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    if (damage > 0) {
      this.life = Math.max(0, this.life - damage);
    }
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    this.position -= Math.min(Math.abs(distance), this.speed);
  }

  moveRight(distance) {
    this.position += Math.min(Math.abs(distance), this.speed);
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isDead() || damage <= 0) {
      return;
    }

    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.log(`${this.name} блокирует удар. Прочность оружия — ${this.weapon.durability.toFixed(1)}.`);
      this.checkWeapon();
      return 'block';
    }

    if (this.dodged()) {
      this.log(`${this.name} уклоняется.`);
      return 'dodge';
    }

    const life = this.life;
    this.takeDamage(damage);
    const loss = (life - this.life).toFixed(2);
    const status = `${this.life.toFixed(2)} ОЗ и ${this.magic.toFixed(2)} маны`;
    this.log(`${this.name} теряет ${loss} ОЗ. Осталось ${status}.`);

    if (this.isDead()) {
      this.log(`${this.name} выбывает из боя.`);
    }

    return 'hit';
  }

  checkWeapon() {
    if (this.weapon.isBroken()) {
      const previous = this.weapon.name;
      this.weapon = this.weapon instanceof Knife ? new Arm() : new Knife();
      this.log(`${this.name} меняет оружие. ${previous} → ${this.weapon.name}.`);
    }
  }

  canAttack(enemy) {
    return enemy !== this && !this.isDead() && !enemy.isDead()
      && Math.abs(this.position - enemy.position) <= this.weapon.range;
  }

  tryAttack(enemy) {
    this.checkWeapon();

    if (!this.canAttack(enemy)) {
      this.log(`${this.name} не может атаковать цель.`);
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    const result = enemy.защита(this);
    this.checkWeapon();
    return result;
  }

  // Названия трёх действий для ручного поединка взяты из условия.
  удар(enemy) {
    this.tryAttack(enemy);
  }

  защита(attacker) {
    if (!attacker.canAttack(this)) {
      return;
    }

    const distance = Math.abs(this.position - attacker.position);

    if (distance === 0) {
      this.moveRight(1);
      this.log(`${attacker.name} отбрасывает противника вправо и удваивает удар.`);
      return this.takeAttack(2 * attacker.getDamage(1));
    } else {
      return this.takeAttack(attacker.getDamage(distance));
    }
  }

  chooseEnemy(players) {
    let target = null;

    for (const player of players) {
      if (player !== this && !player.isDead() && (!target || player.life < target.life)) {
        target = player;
      }
    }

    return target;
  }

  moveToEnemy(enemy) {
    this.move(enemy.position - this.position);
  }

  turn(players) {
    if (this.isDead()) {
      return;
    }

    const enemy = this.chooseEnemy(players);

    if (enemy) {
      this.moveToEnemy(enemy);
      this.log(`${this.name} [${this.position}] → ${enemy.name} [${enemy.position}] · ${this.weapon.name}`);
      return this.tryAttack(enemy);
    }
  }
}

module.exports = Player;
