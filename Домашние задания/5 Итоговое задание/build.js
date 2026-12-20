const fs = require('node:fs');
const path = require('node:path');

// Встраиваем локальные CommonJS-модули и ресурсы, чтобы игра работала через file://.
const modules = new Map();

function bundle(file) {
  const id = path.relative(__dirname, file).split(path.sep).join('/');

  if (!modules.has(id)) {
    const code = fs.readFileSync(file, 'utf8').replace(/require\('(\.[^']+)'\)/g, (call, request) => {
      const dependency = require.resolve(path.resolve(path.dirname(file), request));
      return `load('${bundle(dependency)}')`;
    });
    modules.set(id, `'${id}': function (module, load) {\n${code}\n}`);
  }

  return id;
}

const entry = bundle(require.resolve('./web/main'));
const script = `
(() => {
  const modules = {${[...modules.values()].join(',\n')}};
  const cache = {};

  function load(id) {
    if (!cache[id]) {
      cache[id] = { exports: {} };
      modules[id](cache[id], load);
    }

    return cache[id].exports;
  }

  load('${entry}');
})();`;

const style = fs.readFileSync('web/style.css', 'utf8').replace(/url\((assets\/[^)]+)\)/g, (call, name) => {
  const format = name.endsWith('.png') ? 'image/png' : 'font/woff2';
  const data = fs.readFileSync(path.join('web', name)).toString('base64');
  return `url(data:${format};base64,${data})`;
});

const licenses = ['Golos', 'PressStart'].map(font =>
  fs.readFileSync(`web/assets/${font}-LICENSE.txt`, 'utf8')
).join('\n');
const template = fs.readFileSync('web/template.html', 'utf8');
const page = template.replace('/*STYLE*/', () => style).replace('/*CODE*/', () => script);
fs.writeFileSync('index.html', `${page}\n<!--\n${licenses}\n-->\n`);
