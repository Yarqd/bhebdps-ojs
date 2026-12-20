const { prepareBattle } = require('./arena');
const { getTurns } = require('./battle');

function capture(player) {
  return {
    name: player.name,
    role: player.description,
    position: player.position,
    life: player.life,
    maxLife: player.maxLife,
    magic: player.magic,
    maxMagic: player.maxMagic,
    weapon: player.weapon.name,
    durability: player.weapon.durability,
    limit: player.weapon.initDurability
  };
}

class Match {
  constructor(seed, names) {
    this.log = [];
    this.players = prepareBattle(seed, message => this.log.push(message), names);

    if (this.players.length < 2) {
      throw new RangeError('Выберите минимум двух бойцов.');
    }

    this.stats = new Map(this.players.map(player => [player.name, {
      damage: 0,
      kills: 0,
      blocks: 0,
      dodges: 0
    }]));
    this.queue = getTurns(this.players);
    this.step = this.queue.next();
  }

  get current() {
    return this.step.done ? null : this.step.value;
  }

  get winner() {
    return this.step.done ? this.step.value : null;
  }

  snapshot() {
    return this.players.map(capture);
  }

  act(targetName, spell = false, tactic = 'approach') {
    const { player, survivors, round } = this.current;
    const target = targetName
      ? survivors.find(enemy => enemy.name === targetName && enemy !== player)
      : player.chooseEnemy(survivors);

    if (!target) {
      throw new RangeError('Недоступная цель.');
    }

    if (spell && (!player.заклинание || player.magic < 12)) {
      throw new RangeError('Заклинание недоступно.');
    }

    const before = this.snapshot();
    const life = target.life;
    let result;

    if (targetName) {
      if (tactic === 'approach') {
        player.moveToEnemy(target);
      } else if (tactic === 'retreat') {
        player.move(player.position <= target.position ? -1 : 1);
      }

      this.log.push(`${player.name} [${player.position}] → ${target.name} [${target.position}]`);
      result = spell ? player.заклинание(target) : player.tryAttack(target);
    } else {
      result = player.turn(survivors);
    }

    const damage = life - target.life;
    const stats = this.stats.get(player.name);
    stats.damage += damage;

    if (target.isDead()) {
      stats.kills += 1;
    }

    if (result === 'block') {
      this.stats.get(target.name).blocks += 1;
    } else if (result === 'dodge') {
      this.stats.get(target.name).dodges += 1;
    }

    this.step = this.queue.next();
    return {
      actor: player.name,
      target: target.name,
      before,
      after: this.snapshot(),
      result,
      damage,
      round,
      spell
    };
  }
}

module.exports = Match;
