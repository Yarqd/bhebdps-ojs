const { heroes, drawHero } = require('./sprites');

function makePortrait(name) {
  const tile = document.createElement('canvas');
  tile.width = 26;
  tile.height = 26;
  const brush = tile.getContext('2d');
  brush.translate(-5, name === 'Борей' ? -6 : -2);
  drawHero(brush, name);
  return tile.toDataURL();
}

function layout(players, width) {
  const active = players.filter(hero => hero.life > 0).sort((left, right) => left.position - right.position);
  const first = active[0].position;
  const last = active.at(-1).position;
  const span = Math.max(12, last - first);
  const gap = Math.min(0.13, 0.8 / (active.length - 1));
  const result = {};
  let offset = 0;

  // Пространство для спрайтов добавляется только на экране.
  for (let i = 0; i < active.length; i += 1) {
    const wanted = (active[i].position - (first + last) / 2) * 0.8 / span;
    offset = Math.max(i ? offset + gap : -0.4, wanted);
    result[active[i].name] = offset;
  }

  const center = (offset + result[active[0].name]) / 2;

  for (const hero of active) {
    result[hero.name] = (result[hero.name] - center + 0.5) * width;
  }

  return result;
}

const tile = document.createElement('canvas');
tile.width = 56;
tile.height = 48;
const brush = tile.getContext('2d');
const mix = (start, end, amount) => start + (end - start) * amount;
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => value * value * (3 - 2 * value);

function paint(ctx, party, action, progress, time, focus, target, human, inBattle) {
  const width = ctx.canvas.clientWidth;
  const height = ctx.canvas.clientHeight;
  const scale = Math.min(2, window.devicePixelRatio || 1);

  if (ctx.canvas.width !== Math.round(width * scale) || ctx.canvas.height !== Math.round(height * scale)) {
    ctx.canvas.width = Math.round(width * scale);
    ctx.canvas.height = Math.round(height * scale);
  }

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);

  const mobile = width < 680;
  const ground = Math.round(height * 0.82);
  const size = Math.min(height / 132, width / (party.length > 4 ? 296 : 220), 5.4);
  const initial = layout(action ? action.before : party, width);
  const final = action ? layout(action.after, width) : initial;
  // Если цель погибла, сохраняем её место вплоть до момента попадания.
  const leaving = action && !(action.target in final);
  const approach = leaving ? layout(action.after.map(hero =>
    hero.name === action.target ? { ...hero, life: 1 } : hero
  ), width) : final;
  const travel = ease(clamp(progress / (action?.result ? 0.41 : 0.9)));
  const strike = action?.result ? clamp((progress - 0.36) / 0.37) : 0;
  const swing = Math.sin(strike * Math.PI);
  const impact = clamp((progress - 0.6) / 0.4);
  const flash = Math.sin(impact * Math.PI);
  const from = action?.actor;
  const to = action?.target;
  const direction = initial[from] < initial[to] ? 1 : -1;
  const spots = {};

  for (let i = 0; i < 54; i += 1) {
    const pointX = (width * (i * 0.618 % 1) + time * (4 + i % 11)) % width;
    const pointY = height * (0.78 - ((i * 0.37 + time * 0.038) % 0.7)) + Math.sin(time + i) * 7;
    ctx.fillStyle = i % 3 ? '#ffda87' : '#fffad0';
    ctx.globalAlpha = 0.35 + Math.sin(time * 2 + i) * 0.32;
    ctx.fillRect(Math.floor(pointX), Math.floor(pointY), 2 + i % 3, 2 + i % 2);
  }

  ctx.globalAlpha = 1;

  for (const hero of party) {
    const name = hero.name;

    if (!(name in initial)) {
      continue;
    }

    const mover = name === from;
    const victim = name === to;
    const dead = victim && !(name in final);
    const color = heroes[name][2];
    const facing = mover ? direction : victim ? -direction : initial[name] > width / 2 ? -1 : 1;
    const recoil = victim ? flash * (action.result === 'dodge' ? 8 : 3) * direction : 0;
    const lunge = mover ? direction * swing * 6 : 0;
    const next = mix(approach[name], final[name] ?? approach[name], ease(impact));
    const pointX = Math.round(mix(initial[name], next, travel) + (recoil + lunge) * size);
    const walk = mover && action.before.find(item => item.name === name).position !== action.after.find(item => item.name === name).position && travel < 1 ? Math.round(Math.sin(travel * 13) * 2) : 0;
    const jump = mover ? swing * 3 : victim && action.result === 'dodge' ? flash * 8 : 0;
    const pointY = ground - Math.round(size * (Math.abs(walk) + jump));
    spots[name] = pointX;
    ctx.save();
    ctx.globalAlpha = dead ? 1 - impact : 1;
    ctx.fillStyle = '#28132c8a';
    ctx.beginPath();
    ctx.ellipse(pointX, ground, size * 15, size * 2.3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (name === focus || name === target || name === human) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = name === target ? '#ff675a' : name === human ? '#73ffcd' : '#ffeb94';
      ctx.stroke();
    }

    brush.clearRect(0, 0, 56, 48);
    brush.save();
    brush.translate(6, 3);
    drawHero(brush, name, {
      walk,
      swing: mover ? swing : 0,
      tick: time + Object.keys(heroes).indexOf(name) * 1.65,
      weapon: hero.weapon
    });
    brush.restore();
    ctx.save();
    ctx.translate(pointX, pointY);
    ctx.scale(facing, 1);

    if (dead) {
      ctx.rotate(-impact * 1.4);
    }

    if (victim && action.result === 'hit' && impact > 0 && impact < 0.35) {
      ctx.filter = 'brightness(2)';
    }

    ctx.drawImage(tile, -24 * size, -46 * size, 56 * size, 48 * size);
    ctx.restore();

    const font = mobile ? Math.min(12, width / 39) : Math.max(12, Math.min(16, width / 91));
    const label = name + (human === name ? ' ★' : '');
    ctx.font = `650 ${font}px Golos, sans-serif`;
    ctx.textAlign = 'center';
    const halfWidth = Math.ceil(ctx.measureText(label).width / 2 + (mobile ? 5 : 10));
    const top = Math.floor(ground - 46 * size - font * 2.5);
    ctx.fillStyle = '#171126e6';
    ctx.fillRect(pointX - halfWidth, top, 2 * halfWidth, font + 9);
    ctx.fillStyle = name === focus ? '#ffe598' : '#fff7ea';
    ctx.fillText(label, pointX, top + font + 2);
    ctx.fillStyle = inBattle ? '#57253a' : color;
    ctx.fillRect(pointX - halfWidth, top + font + 8, halfWidth * 2, 3);

    if (inBattle) {
      ctx.fillStyle = '#8dea8a';
      ctx.fillRect(pointX - halfWidth, top + font + 8, halfWidth * 2 * hero.life / hero.maxLife, 3);
    }

    ctx.restore();
  }

  if (action?.result) {
    const tint = heroes[from][2];
    const end = spots[to];
    const start = spots[from];
    const shot = clamp((progress - 0.4) / 0.2);
    const high = ground - 20 * size;
    const weapon = action.before.find(hero => hero.name === from).weapon;
    const ranged = ['Лук', 'Длинный лук'].includes(weapon);
    const magic = ['Посох', 'Посох Бури'].includes(weapon) || action.spell;
    ctx.save();

    if (shot > 0 && shot < 1) {
      const pointX = mix(start, end, shot);

      if (magic) {
        ctx.shadowColor = tint;
        ctx.shadowBlur = 17;

        for (let i = 0; i < 10; i += 1) {
          ctx.fillStyle = i === 0 ? '#fff' : tint;
          ctx.fillRect(pointX - i * size * 2 * direction, high + size * Math.sin(i), size * 3, size * 3);
        }
      } else if (ranged) {
        ctx.fillStyle = '#4b1f26';
        ctx.fillRect(pointX - direction * 13 * size, high, direction * 13 * size, size);
        ctx.fillStyle = '#fff1aa';
        ctx.fillRect(pointX, high - size, size * 2, size * 3);
      } else {
        ctx.lineWidth = size * 2;
        ctx.strokeStyle = '#fff1bd';
        ctx.beginPath();
        ctx.moveTo(start, high - 15 * size);
        ctx.quadraticCurveTo(pointX + direction * size * 10, high - size * 16, pointX, high + size * 3);
        ctx.stroke();
      }
    }

    if (impact > 0) {
      const block = action.result === 'block';
      const dodge = action.result === 'dodge';
      ctx.globalAlpha = clamp((1 - impact) * 5);

      if (block) {
        ctx.fillStyle = '#97eaff';
        ctx.strokeStyle = '#3585d8';
        ctx.lineWidth = 3;
        ctx.globalAlpha = flash * 0.85;
        ctx.beginPath();
        ctx.moveTo(end - 11 * size, high - 10 * size);
        ctx.lineTo(end + 11 * size, high - 10 * size);
        ctx.lineTo(end + 10 * size, high + 5 * size);
        ctx.lineTo(end, high + 13 * size);
        ctx.lineTo(end - 10 * size, high + 5 * size);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = clamp((1 - impact) * 5);
      }

      for (let i = 0; i < 14 && !dodge; i += 1) {
        const radius = (8 + 22 * impact) * size;
        ctx.fillStyle = i % 2 ? '#fff7ce' : block ? '#82e8ff' : tint;
        ctx.fillRect(end + radius * Math.cos(i * 2.4), high + radius * Math.sin(i * 2.4), size * 2, size * 2);
      }

      const text = block ? 'Блок' : dodge ? 'Уворот' : `−${Number(action.damage.toFixed(1))}`;
      ctx.textAlign = 'center';
      ctx.font = `${mobile ? 10 : 16}px Pixel`;
      ctx.fillStyle = block || dodge ? '#9cffff' : '#fff49f';
      ctx.strokeStyle = '#211126';
      ctx.lineWidth = 5;
      const pointY = ground - 47 * size - 50 - impact * 38;
      const pointX = Math.max(54, Math.min(width - 54, end));
      ctx.strokeText(text, pointX, pointY);
      ctx.fillText(text, pointX, pointY);
    }

    ctx.restore();
  }

  return spots;
}

module.exports = { paint, makePortrait };
