const Match = require('../src/match');
const { createPlayers } = require('../src/arena');
const { heroes } = require('./sprites');
const { paint, makePortrait } = require('./scene');
const icon = require('./icons');

const find = id => document.getElementById(id);
const field = find('field');
const ctx = field.getContext('2d');
const dialog = find('dialog');
const content = find('content');
const roster = createPlayers();
const portraits = new Map(roster.map(hero => [hero.name, makePortrait(hero.name)]));
const names = roster.map(hero => hero.name);
const speeds = [...find('speeds').children];
let selected = [...names];
let human = null;
let seed = 42;
let speed = 1;
let sound = false;
let audio;
let match;
let mode;
let action;
let screen;
let progress;
let spots = {};
let clock = 0;
let last = performance.now();
let rounds;
let records = [];

for (const node of document.querySelectorAll('[data-icon]')) {
  node.outerHTML = icon(node.dataset.icon);
}

function playTone(frequency, delay = 0, duration = 0.1, type = 'triangle') {
  if (!sound) {
    return;
  }

  const wave = audio.createOscillator();
  const volume = audio.createGain();
  const start = audio.currentTime + delay;
  wave.type = type;
  wave.frequency.value = frequency;
  wave.connect(volume);
  volume.connect(audio.destination);
  volume.gain.setValueAtTime(0.06, start);
  volume.gain.exponentialRampToValueAtTime(0.001, start + duration);
  wave.start(start);
  wave.stop(start + duration);
}

function show(title, body) {
  find('title').textContent = title;
  content.innerHTML = body;
  dialog.showModal();
  dialog.scrollTop = 0;
}

function renderIdentity(name) {
  const palette = heroes[name];
  return `<div class="identity" style="--accent:${palette[2]};--tint:${palette[0]}">
    <img alt="" class="portrait" src="${portraits.get(name)}">
    <div><b>${name}</b><small>${palette[4]}</small></div></div>`;
}

function renderMeter(kind, value, max, detailed = false) {
  const [color, label] = {
    heart: ['#ff5766', 'Здоровье'],
    mana: ['#52adff', 'Мана'],
    blade: ['#ffc45c', 'Прочность']
  }[kind];
  const percent = max === Infinity ? 100 : value / max * 100;
  const amount = max === Infinity ? '∞' : Math.ceil(value) + (detailed ? ` / ${max}` : '');

  return `<div class="meter" title="${label} · ${amount}" style="--bar:${color}">
    <span style="color:${color}">${icon(kind)}</span>
    <div class="track"><span style="width:${percent}%"></span></div>${amount}</div>`;
}

function renderBars(hero, detailed) {
  return renderMeter('heart', hero.life, hero.maxLife, detailed)
    + renderMeter('mana', hero.magic, hero.maxMagic, detailed)
    + renderMeter('blade', hero.durability, hero.limit, detailed);
}

function updateCards() {
  const lineup = [...screen].sort((left, right) => left.position - right.position);

  if (mode === 'ready') {
    find('cards').innerHTML = lineup.map(hero =>
      `<button class="card" data-name="${hero.name}" style="--accent:${heroes[hero.name][2]}">${renderIdentity(hero.name)}<div></div></button>`
    ).join('');
    find('cards').style.gridTemplateColumns = selected.length < 4 ? `repeat(${selected.length},1fr)` : '';
  }

  for (const card of find('cards').children) {
    const hero = screen.find(item => item.name === card.dataset.name);
    card.classList.toggle('out', !hero.life);
    card.classList.toggle('current', hero.name === (action?.actor || (mode === 'ready' ? human : match.current?.player.name)));
    card.lastElementChild.innerHTML = renderBars(hero, false);
    card.title = `${hero.name} · ${hero.weapon} · позиция ${hero.position}`;
  }

  find('amount').textContent = `${screen.filter(hero => hero.life).length} / ${selected.length}`;
}

function prepare() {
  find('tactic').value = 'approach';
  match = new Match(seed, selected);
  screen = match.snapshot();
  mode = 'ready';
  rounds = 1;
  action = null;
  progress = 0;
  find('event').textContent = human ? `Ваш герой — ${human}` : '';
  find('seed').innerHTML = icon('dice') + `Бой №${seed}`;
  find('mode').title = 'Выбор героя или автоматический бой';
  find('mode').innerHTML = icon(human ? 'helmet' : 'bot') + (human || 'Автобой') + icon('down');
  updateControls();
}

function updateControls() {
  const ready = mode === 'ready';
  document.body.classList.toggle('controlling', Boolean(human) && !ready);
  const manual = mode === 'manual';
  const ended = mode === 'ended';
  const paused = mode === 'paused';
  find('manual').hidden = !manual;
  find('controls').hidden = manual;
  find('setup').hidden = !ready;
  find('reset').hidden = ready;
  find('mode').hidden = !ready;
  find('seed').disabled = !ready;
  find('round').hidden = ready;
  find('round').textContent = `Раунд ${rounds}`;

  if (manual) {
    const { player, survivors } = match.current;
    const enemies = survivors.filter(enemy => enemy !== player);
    find('actor').textContent = `Ваш ход · ${player.name}`;
    find('target').innerHTML = enemies.map(enemy =>
      `<option value="${enemy.name}">${enemy.name} · ${Math.ceil(enemy.life)} ОЗ</option>`
    ).join('');
    find('target').value = player.chooseEnemy(survivors).name;
    updateTarget();
  } else {
    const text = ready ? 'Начать бой' : ended ? 'Итоги боя' : paused ? 'Продолжить' : 'Пауза';
    const mark = ready ? 'swords' : ended ? 'crown' : paused ? 'play' : 'pause';
    find('start').innerHTML = icon(mark) + text;
  }

  updateCards();
}

function updateTarget() {
  const { player, survivors } = match.current;
  const enemy = survivors.find(item => item.name === find('target').value);
  const distance = Math.abs(player.position - enemy.position);
  const tactic = find('tactic').value;
  const advance = tactic === 'approach' ? player.speed : tactic === 'hold' ? 0 : -1;
  const reach = distance - advance <= player.weapon.range;
  find('hit').textContent = reach ? 'Атаковать' : {
    approach: 'Сблизиться',
    hold: 'Пропустить',
    retreat: 'Отойти'
  }[tactic];
  find('spell').hidden = !player.заклинание;
  find('spell').disabled = !reach || player.magic < 12;
  find('event').textContent = `До цели ${distance} · Шаг ${player.speed} · Дальность ${player.weapon.range}`;
}

function chooseTarget(name) {
  if (mode === 'manual' && name !== human && screen.some(hero => hero.name === name && hero.life)) {
    find('target').value = name;
    updateTarget();
    return;
  }

  showDetails(name);
}

function showDetails(name) {
  const hero = screen.find(item => item.name === name);
  const info = roster.find(item => item.name === name);
  const actual = match.players.find(item => item.name === name) || info;
  const body = hero ? renderBars(hero, true) : '';
  const pick = mode === 'ready' && selected.includes(name)
    ? '<div class="actions"><button id="take" class="primary">Играть за героя</button></div>' : '';
  show(heroes[name][4], `<div class="stats">${renderIdentity(name)}</div>
    <p>${heroes[name][5]}</p>${body}
    <div class="row">Оружие <strong>${hero?.weapon || actual.weapon.name}</strong></div>
    <div class="row">Атака / скорость <strong>${info.attack} / ${info.speed}</strong></div>
    <div class="row">Ловкость / удача <strong>${info.agility} / ${info.luck}</strong></div>
    <div class="row">Дальность оружия <strong>${actual.weapon.range}</strong></div>${pick}`);

  if (pick) {
    find('take').onclick = () => {
      human = name;
      dialog.close();
      prepare();
    };
  }
}

function openPicker(kind) {
  const lineup = kind === 'mode' ? selected : names;
  const draft = new Set(selected);
  const title = kind === 'heroes' ? 'Герои' : kind === 'mode' ? 'Кем играть?' : 'Состав боя';
  const buttons = lineup.map(name =>
    `<button class="pick" data-name="${name}" style="--accent:${heroes[name][2]}">${renderIdentity(name)}</button>`
  ).join('');
  const hint = kind === 'setup' ? '<p>Выберите от двух до шести участников.</p>' : '';
  const footer = kind === 'heroes' ? '' : `<div class="actions"><button class="primary" id="apply">${kind === 'mode' ? 'Автобой' : 'Применить'}</button></div>`;
  show(title, hint + `<div class="picker">${buttons}</div>` + footer);

  function refresh() {
    for (const button of content.querySelectorAll('.pick')) {
      const active = kind === 'mode' ? button.dataset.name === human : draft.has(button.dataset.name);
      button.classList.toggle('selected', active && kind !== 'heroes');
      button.setAttribute('aria-pressed', String(active && kind !== 'heroes'));
    }

    if (kind === 'setup') {
      find('apply').disabled = draft.size < 2;
      find('apply').textContent = `Применить · ${draft.size} / 6`;
    }
  }

  refresh();

  for (const button of content.querySelectorAll('.pick')) {
    button.onclick = () => {
      const name = button.dataset.name;

      if (kind === 'heroes') {
        showDetails(name);
      } else if (kind === 'mode') {
        human = name;
        dialog.close();
        prepare();
      } else {
        if (draft.has(name)) {
          draft.delete(name);
        } else {
          draft.add(name);
        }

        refresh();
      }
    };
  }

  if (kind !== 'heroes') {
    find('apply').onclick = () => {
      selected = names.filter(name => draft.has(name));

      if (kind === 'mode' || !selected.includes(human)) {
        human = null;
      }

      dialog.close();
      prepare();
    };
  }
}

function showResults() {
  const winner = match.winner;
  const scores = [...match.stats].sort((left, right) => right[1].damage - left[1].damage);
  const rows = scores.map(([name, stats]) => `<tr><td>${name}</td><td>${stats.damage.toFixed(1)}</td>
    <td>${stats.kills}</td><td>${stats.blocks}</td><td>${stats.dodges}</td></tr>`).join('');
  const hero = winner ? `<div class="laurel">${icon('crown')}</div><div class="stats">${renderIdentity(winner.name)}<h2>${winner.life.toFixed(1)} ОЗ</h2></div>` : '';
  const title = winner ? (winner.name === human ? 'Победа!' : 'Победитель арены') : 'Ничья';
  show(title, `${hero}<p>Бой №${seed} · Сыграно раундов — ${rounds}</p>
    <table><thead><tr><th>Герой</th><th>Урон</th><th>Убийства</th><th>Блоки</th><th>Увороты</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <div class="actions"><button class="metal" id="again">Повторить</button>
    <button class="primary" id="new">Новый бой</button></div>`);
  find('again').onclick = () => {
    dialog.close();
    prepare();
    start();
  };
  find('new').onclick = () => {
    dialog.close();
    seed = (seed + 1) >>> 0;
    prepare();
  };
}

function advance() {
  if (!match.current) {
    mode = 'ended';
    records.unshift(`№${seed} · ${match.winner?.name || 'Ничья'} · раундов ${rounds}`);
    updateControls();
    showResults();
    [392, 523, 659, 784].forEach((note, i) => playTone(note, i * 0.13, 0.4));
    return;
  }

  rounds = match.current.round;

  if (match.current.player.name === human) {
    mode = 'manual';
    updateControls();
    playTone(650);
  } else {
    runTurn();
  }
}

function runTurn(targetName, spell) {
  mode = 'playing';
  action = match.act(targetName, spell, find('tactic').value);
  progress = 0;
  updateControls();
  const verb = action.result ? (spell ? 'применяет заклинание' : 'атакует') : 'манёвр';
  find('event').textContent = `${action.actor} → ${action.target} · ${verb}`;
}

function start() {
  if (mode === 'ready') {
    playTone(440);
    playTone(660, 0.08);
    advance();
  } else if (mode === 'ended') {
    showResults();
  } else if (mode !== 'manual') {
    mode = mode === 'playing' ? 'paused' : 'playing';
    updateControls();
  }
}

function reset() {
  if (mode === 'ended') {
    prepare();
    return;
  }

  show('Закончить бой?', '<p>Текущий бой будет сброшен. Состав и номер сохранятся.</p><div class="actions"><button class="metal" id="back">Продолжить</button><button class="primary" id="stop">К подготовке</button></div>');
  find('back').onclick = () => dialog.close();
  find('stop').onclick = () => {
    dialog.close();
    prepare();
  };
}

function animateFrame(now) {
  const delta = Math.min(80, now - last);
  last = now;

  if (dialog.open || mode === 'paused' || document.hidden) {
    requestAnimationFrame(animateFrame);
    return;
  }

  clock += delta / 1000;

  if (action) {
    const previous = progress;
    progress = Math.min(1, progress + delta * speed / (action.result ? 1270 : 680));

    if (previous < 0.6 && progress >= 0.6) {
      screen = action.after;
      updateCards();

      if (action.result) {
        const note = { block: 810, dodge: 430, hit: 105 }[action.result];
        playTone(note, 0, 0.16, 'square');
        const result = {
          block: 'Блок',
          dodge: 'Уклонение',
          hit: `Урон ${action.damage.toFixed(1)}`
        };
        find('event').textContent = `${action.actor} → ${action.target} · ${result[action.result]}`;
      }
    }

    if (progress === 1) {
      action = null;
      progress = 0;
      advance();
    }
  }

  const target = mode === 'manual' ? find('target').value : null;
  const focus = action?.actor || (mode === 'manual' ? human : null);
  spots = paint(ctx, screen, action, progress, clock, focus, target, human, mode !== 'ready');
  requestAnimationFrame(animateFrame);
}

find('mode').onclick = () => openPicker('mode');
find('setup').onclick = () => openPicker('setup');
find('heroes').onclick = () => openPicker('heroes');
find('arena').onclick = () => mode === 'ready' ? openPicker('setup') : reset();
find('target').onchange = updateTarget;
find('tactic').onchange = updateTarget;
find('hit').onclick = () => runTurn(find('target').value);
find('spell').onclick = () => runTurn(find('target').value, true);
find('start').onclick = start;
find('reset').onclick = reset;
find('leave').onclick = reset;
find('close').onclick = () => dialog.close();

find('seed').onclick = () => {
  show('Номер боя', `<p>Один номер и один состав дают одинаковую расстановку и броски удачи в автобое.</p>
    <form><input type="number" required min="0" max="4294967295" value="${seed}" aria-label="Номер боя">
    <div class="actions"><button type="button" class="metal" id="random">Случайный</button>
    <button type="submit" class="primary">Применить</button></div></form>`);
  const input = content.querySelector('input');
  find('random').onclick = () => {
    input.value = Math.floor(Math.random() * 100000);
  };
  content.querySelector('form').onsubmit = event => {
    event.preventDefault();
    seed = Number(input.value);
    dialog.close();
    prepare();
  };
};

find('journal').onclick = () => {
  const rows = match.log.map(line => line.startsWith('\n') ? `<b>${line}</b>` : `<div>${line}</div>`);
  const history = records.slice(0, 5).map(text => `<div>${text}</div>`).join('');
  show('Журнал боя', `<div class="log">${rows.join('')}</div>${history ? '<p>Последние бои</p>' + history : ''}`);
  const log = content.querySelector('.log');
  log.scrollTop = log.scrollHeight;
};

find('help').onclick = () => show('Как играть', `<p>На мосту останется один герой. Выберите состав и нажмите «Начать бой». В автобое все идут к противнику с наименьшим здоровьем и атакуют, если хватает дальности.</p>
  <p>Чтобы управлять героем, нажмите «Автобой» и выберите персонажа. В свой ход выберите цель в списке или нажмите на соперника. Выберите движение перед атакой. Можно подойти, остаться на месте или отступить на клетку. Если цель вне досягаемости, герой только переместится. Лучнику выгодно сохранять дистанцию. Маг и демиург могут потратить 12 маны вместо прочности оружия.</p>
  <p>Красная шкала — здоровье, синяя — мана, золотая — прочность. Сломанное оружие сменяется ножом, затем остаются руки. На одной клетке удар удваивается.</p>
  <p>Пробел запускает или приостанавливает автобой. Клавиши 1, 2 и 4 меняют скорость. Открытое окно останавливает время.</p>`);

find('sound').onclick = () => {
  audio = audio || new AudioContext();
  audio.resume();
  sound = !sound;
  find('sound').innerHTML = icon(sound ? 'sound' : 'mute');
  find('sound').title = sound ? 'Выключить звук' : 'Включить звук';
  find('sound').ariaLabel = find('sound').title;
  playTone(523);
};

if (!document.fullscreenEnabled) {
  find('full').hidden = true;
}

find('full').onclick = async () => {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
  } else {
    await document.documentElement.requestFullscreen();
  }
};

for (const button of speeds) {
  button.onclick = () => {
    speed = parseInt(button.textContent, 10);
    speeds.forEach(item => item.classList.toggle('chosen', item === button));
  };
}

find('cards').onclick = event => {
  const card = event.target.closest('.card');

  if (card) {
    chooseTarget(card.dataset.name);
  }
};

field.onclick = event => {
  const rect = field.getBoundingClientRect();
  const pointX = event.clientX - rect.left;
  const pointY = event.clientY - rect.top;
  const nearest = Object.keys(spots).sort((left, right) => Math.abs(pointX - spots[left]) - Math.abs(pointX - spots[right]))[0];

  if (Math.abs(pointX - spots[nearest]) < rect.width * 0.068 && pointY > rect.height * 0.25 && pointY < rect.height * 0.89) {
    chooseTarget(nearest);
  }
};

document.addEventListener('keydown', event => {
  if (dialog.open || event.repeat || mode === 'manual') {
    return;
  }

  if (event.code === 'Space') {
    event.preventDefault();
    start();
  } else if (['1', '2', '4'].includes(event.key)) {
    speeds.find(item => item.textContent.startsWith(event.key)).click();
  }
});

prepare();
requestAnimationFrame(animateFrame);
