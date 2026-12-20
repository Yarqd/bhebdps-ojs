// У каждого бойца собственная палитра от тени до блика.
const heroes = {
  Ратмир: [
    '#811e42',
    '#dd3344',
    '#ff805b',
    '#ffd29e',
    'Воин',
    'При здоровье ниже половины может принять урон за счёт маны.'
  ],
  Ива: [
    '#145144',
    '#26975d',
    '#88d960',
    '#e9ffad',
    'Лучник',
    'Чем дальше цель, тем сильнее выстрел в пределах дальности лука.'
  ],
  Оникс: [
    '#423084',
    '#8051d6',
    '#ca93ff',
    '#fce4ff',
    'Маг',
    'Пока маны больше половины, тратит 12 маны и снижает урон вдвое.'
  ],
  Борей: [
    '#86391d',
    '#d26322',
    '#ffae36',
    '#ffe393',
    'Гном',
    'Может вдвое ослабить каждый шестой удар. Наследует защиту воина.'
  ],
  Веста: [
    '#542776',
    '#ae3988',
    '#ff78ae',
    '#ffd3ea',
    'Арбалетчик',
    'Большая дальность, повышенная ловкость и мощный выстрел издалека.'
  ],
  Эос: [
    '#11487c',
    '#1688ac',
    '#55f4e3',
    '#ccfff9',
    'Демиург',
    'Пока есть мана, может усилить удар в полтора раза. Наследует защиту мага.'
  ]
};

const ink = '#171126';
const iron = '#48506e';
const steel = '#8d9fbd';
const light = '#e0edff';
const gold = '#ffcb57';
const brass = '#ad582d';
const skin = '#ffbc80';
const hair = '#78352e';

// Сетка 40 × 44. Ступенчатые линии остаются резкими при любом масштабе.
function drawHero(ctx, name, pose = {}) {
  const [shade, mid, bright, shine] = heroes[name];
  const knight = name === 'Ратмир';
  const dwarf = name === 'Борей';
  const mage = name === 'Оникс';
  const angel = name === 'Эос';
  const rogue = name === 'Веста';
  const archer = name === 'Ива' || rogue;
  const swing = pose.swing || 0;
  const walk = pose.walk || 0;
  const tick = pose.tick || 0;
  const idle = Math.sin(tick * 3) > 0 ? 1 : 0;
  const robe = mage || angel;
  const plates = knight || dwarf;
  const metal = dwarf ? '#aa612b' : steel;
  const glint = dwarf ? gold : light;

  function drawBox(pointX, pointY, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(pointX), Math.round(pointY), width, height);
  }

  function drawLine(pointX, pointY, endX, endY, color, size = 1) {
    const steps = Math.ceil(Math.max(Math.abs(pointX - endX), Math.abs(pointY - endY), 1));

    for (let i = 0; i <= steps; i += 1) {
      drawBox(pointX + (endX - pointX) * i / steps, pointY + (endY - pointY) * i / steps, size, size, color);
    }
  }

  function drawGem(pointX, pointY, color) {
    drawBox(pointX - 1, pointY - 2, 3, 5, ink);
    drawBox(pointX - 2, pointY - 1, 5, 3, ink);
    drawBox(pointX - 1, pointY - 1, 3, 3, color);
    drawBox(pointX, pointY - 1, 1, 1, '#fff');
  }

  function drawBoot(pointX, pointY) {
    drawBox(pointX, pointY, 6, 8, ink);
    drawBox(pointX + 2, pointY + 5, 6, 3, ink);
    drawBox(pointX + 1, pointY + 1, 4, 3, plates ? metal : shade);
    drawBox(pointX + 1, pointY + 5, 5, 1, plates ? glint : brass);
    drawBox(pointX + 1, pointY + 3, 4, 1, iron);
  }

  ctx.save();
  drawBoot(10 - walk, 35 - Math.max(0, walk));
  drawBoot(20 + walk, 35 + Math.min(0, walk));
  ctx.translate(0, (dwarf ? 4 : 0) - idle - Math.abs(walk % 2));

  // Плащ и вышитая кайма.
  for (let i = 0; i < (dwarf ? 11 : 16); i += 1) {
    const start = 10 - Math.floor(i / 2) + Math.round(Math.sin(tick * 4 + i / 5));
    drawBox(start, 23 + i, 13, 2, ink);
    drawBox(start + 1, 23 + i, 11, 1, shade);
    drawBox(start + 2, 23 + i, 4, 1, mid);
    drawBox(start + 2, 23 + i, 1, 1, bright);
  }

  if (archer) {
    drawLine(12, 31, 4, 17, ink, 4);
    drawLine(12, 30, 5, 18, brass, 2);
    drawLine(5, 18, 2, 13, ink, 2);
    drawLine(5, 17, 3, 14, light);
    drawLine(7, 18, 6, 12, ink, 2);
    drawLine(7, 17, 7, 13, gold);
  }

  drawBox(11, 22, 16, dwarf ? 14 : 16, ink);
  drawBox(13, 23, 12, 12, plates ? iron : shade);
  drawBox(16, 24, 9, 8, plates ? metal : mid);
  drawBox(18, 25, 6, 2, plates ? glint : bright);
  drawBox(12, 31, 14, 3, ink);
  drawBox(19, 31, 4, 3, gold);
  drawBox(20, 32, 2, 1, brass);

  if (robe) {
    drawBox(9, 33, 19, 7, ink);
    drawBox(10, 34, 17, 5, shade);
    drawBox(14, 34, 4, 4, mid);
    drawBox(21, 34, 3, 4, mid);
    drawBox(11, 38, 15, 1, gold);
    drawBox(19, 33, 1, 6, gold);
  }

  drawBox(8, 24, 8, 10, ink);
  drawBox(7, 24, 10, 6, ink);
  drawBox(8, 25, 8, 4, plates ? metal : mid);
  drawBox(9, 25, 6, 1, plates ? glint : bright);
  drawBox(9, 31, 5, 2, brass);
  drawBox(10, 21, 16, 4, shade);
  drawBox(12, 22, 14, 2, bright);
  drawGem(21, 24, gold);

  if (knight) {
    drawLine(17, 10, 13, 4, ink, 5);
    drawBox(6, 3, 11, 5, ink);
    drawLine(6, 4, 1, 11, ink, 4);
    drawLine(17, 10, 13, 5, shade, 3);
    drawBox(6, 4, 10, 3, mid);
    drawBox(8, 4, 7, 1, bright);
    drawLine(6, 5, 2, 11, mid, 2);
    drawLine(4, 8, 1, 12 + idle, bright);
  }

  // Контур головы, лицо, волосы и визор.
  drawBox(9, 11, 19, 10, ink);
  drawBox(11, 9, 15, 14, ink);
  drawBox(13, 8, 11, 15, ink);
  drawBox(10, 12, 17, 8, plates ? iron : shade);
  drawBox(12, 10, 13, 7, plates ? metal : mid);
  drawBox(14, 9, 9, 2, plates ? glint : bright);
  drawBox(14, 14, 13, 7, ink);

  if (plates) {
    drawBox(10, 13, 18, 2, metal);
    drawBox(13, 11, 4, 2, glint);
    drawBox(12, 16, 2, 5, metal);
    drawBox(11, 16, 1, 3, glint);
    drawBox(15, 14, 12, 1, glint);
    drawBox(20, 10, 2, 6, gold);
    drawBox(17, 16, 3, 2, dwarf ? skin : '#92edff');
    drawBox(24, 16, 2, 2, dwarf ? skin : '#92edff');

    if (knight) {
      drawBox(15, 19, 11, 3, metal);
      drawBox(21, 15, 2, 7, glint);
      drawBox(17, 20, 1, 2, ink);
      drawBox(19, 20, 1, 2, ink);
      drawBox(24, 20, 1, 2, ink);
      drawBox(13, 22, 4, 1, mid);
    } else {
      for (const side of [-1, 1]) {
        const base = side === 1 ? 25 : 8;
        drawLine(base, 12, base + side * 4, 10, ink, 4);
        drawLine(base + side * 4, 10, base + side * 5, 6, ink, 3);
        drawLine(base, 13, base + side * 4, 11, gold, 2);
        drawLine(base + side * 4, 11, base + side * 5 + 1, 7, light);
      }

      drawBox(12, 19, 15, 8, ink);
      drawBox(15, 25, 9, 5, ink);
      drawBox(13, 19, 13, 7, shade);
      drawBox(16, 23, 7, 6, mid);
      drawBox(15, 20, 4, 5, mid);
      drawBox(21, 18, 4, 3, skin);
      drawBox(16, 21, 5, 1, bright);
      drawBox(23, 21, 3, 1, bright);
      drawBox(18, 24, 2, 3, bright);
      drawBox(17, 28, 5, 1, gold);
    }
  } else if (archer) {
    const locks = rogue ? '#dad7fc' : '#ffc257';
    drawBox(15, 15, 11, 6, skin);
    drawBox(15, 15, 10, 1, '#c96c5a');
    drawBox(18, 16, 2, 3, ink);
    drawBox(23, 16, 2, 3, ink);
    drawBox(24, 16, 1, 1, light);
    drawBox(16, 19, 2, 1, '#e88066');
    drawBox(19, 16, 1, 1, '#fff');
    drawBox(12, 14, 4, 8, hair);
    drawBox(13, 15, 2, 6, locks);
    drawLine(14, 17, 18, 13, locks, 2);
    drawBox(19, 14, 4, 1, locks);
    drawLine(10, 14, 16, 9, bright, 2);
    drawBox(15, 10, 9, 2, bright);
    drawBox(18, 12, 9, 1, mid);
    drawLine(11, 11, 7, 16, ink, 3);
    drawLine(12, 11, 8, 16, mid, 2);

    if (rogue) {
      drawBox(16, 19, 11, 3, shade);
      drawBox(18, 19, 8, 1, mid);
      drawGem(14, 12, '#64fbff');
    } else {
      drawLine(12, 12, 6, 5, ink, 3);
      drawLine(12, 12, 7, 6, gold, 2);
      drawLine(9, 9, 7, 6, light);
      drawBox(18, 21, 6, 1, skin);
      drawBox(21, 20, 2, 1, hair);
    }
  } else {
    drawBox(16, 15, 11, 6, ink);
    drawBox(18, 17, 2, 2, shine);
    drawBox(24, 17, 2, 2, shine);
    drawBox(13, 15, 2, 7, light);
    drawBox(15, 21, 3, 3, steel);

    if (mage) {
      for (let i = 0; i < 12; i += 1) {
        const pointX = 10 + Math.floor((11 - i) / 2);
        drawBox(pointX, 2 + i, i + 6, 2, ink);
        drawBox(pointX + 1, 2 + i, i + 4, 1, mid);
        drawBox(pointX + 2, 2 + i, 2, 1, bright);
        drawBox(pointX + i + 2, 2 + i, 3, 1, shade);
      }

      drawBox(14, 2, 8, 1, ink);
      drawBox(9, 11, 18, 2, brass);
      drawBox(6, 13, 25, 3, ink);
      drawBox(7, 13, 22, 1, bright);
      drawGem(21, 11, gold);
      drawBox(18, 21, 7, 3, light);
      drawBox(19, 24, 4, 3, steel);
      drawBox(19, 24, 2, 2, light);
    } else {
      drawBox(11, 3 - idle, 16, 1, gold);
      drawBox(16, 4 - idle, 5, 1, shine);
      drawBox(13, 5 - idle, 12, 1, brass);
      drawBox(10, 4 - idle, 2, 1, gold);
      drawBox(26, 4 - idle, 2, 1, gold);

      for (let i = 0; i < 3; i += 1) {
        drawLine(12, 14 + i * 2, 4 + i, 6 + i * 4, ink, 3);
        drawLine(12, 14 + i * 2, 5 + i, 7 + i * 4, light, 2);
      }

      drawLine(12, 10, 20, 14, gold, 2);
      drawLine(21, 14, 26, 9, gold, 2);
      drawGem(21, 13, bright);
    }
  }

  // Перчатка, оружие и отдельный поворот руки при замахе.
  ctx.translate(28 + Math.round(3 * swing), 27 - Math.round(2 * swing));
  ctx.rotate(swing * (archer ? -0.15 : 1.16));
  const knife = pose.weapon === 'Нож';

  if (pose.weapon !== 'Рука') {
    if (knight || knife) {
      const length = knife ? 8 : 17;
      drawLine(0, -2, 6, -length, ink, 4);
      drawLine(1, -3, 7, -length, steel, 2);
      drawLine(1, -3, 7, -length, light);
      drawLine(-2, -5, 5, -2, ink, 2);
      drawLine(-2, -5, 5, -2, gold);
      drawBox(-2, 3, 3, 2, gold);
    } else if (archer) {
      const size = rogue ? 13 : 10;

      for (const sign of [-1, 1]) {
        drawLine(3, 0, 1, sign * (size - 3), ink, 3);
        drawLine(1, sign * (size - 3), -3, sign * size, ink, 3);
        drawLine(4, 0, 2, sign * (size - 3), gold, 1);
        drawLine(2, sign * (size - 3), -2, sign * size, gold, 1);
        drawLine(-2, sign * size, -4 - 6 * swing, 0, light);
      }

      drawLine(-5 - 6 * swing, 0, 8, 0, hair, 2);
      drawBox(8, -1, 2, 3, light);
      drawBox(10, 0, 1, 1, light);
    } else {
      drawLine(-2, 10, 2, -15, ink, 3);
      drawLine(-1, 10, 3, -15, brass);
      drawBox(2, -12, 3, 2, gold);

      if (dwarf) {
        drawBox(-3, -16, 12, 7, ink);
        drawBox(7, -17, 4, 10, ink);
        drawBox(0, -15, 8, 4, iron);
        drawBox(7, -15, 3, 7, light);
        drawBox(6, -14, 2, 5, steel);
        drawGem(3, -13, gold);
      } else {
        const core = angel ? bright : '#d993ff';
        drawLine(3, -13, -2, -18, ink, 2);
        drawLine(3, -13, 8, -18, ink, 2);
        drawLine(3, -13, -1, -17, gold);
        drawLine(3, -13, 8, -17, gold);
        drawGem(4, -19 - idle, core);
        drawBox(4, -23 - idle, 1, 1, '#fff');
      }
    }
  }

  drawBox(-3, -2, 6, 5, ink);
  drawBox(-2, -1, 4, 3, plates ? metal : skin);
  drawBox(-2, -1, 3, 1, glint);
  ctx.restore();
}

module.exports = { heroes, drawHero };
