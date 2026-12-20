const paths = {
  swords: 'M1 1h3l8 8 2-2 1 1-2 3 3 3-2 2-3-3-3 2-1-1 2-2-8-8zM15 1h-3L9 4l3 3 3-3zM4 8l-1 1-1-2-2 2 3 3-3 2 2 2 3-3 2 2 1-2z',
  helmet: 'M4 1h8v2h2v2h1v9h-3v1H9V9h4V7H3v2h4v6H4v-1H1V5h1V3h2z',
  book: 'M1 2h5v1h4V2h5v12h-5v1H6v-1H1zm2 2v8h3v1h1V5H6V4zm10 0h-3v1H9v8h1v-1h3z',
  full: 'M1 1h6v2H3v4H1zm8 0h6v6h-2V3H9zM1 9h2v4h4v2H1zm12 0h2v6H9v-2h4z',
  help: 'M4 1h8v1h2v2h1v8h-1v2h-2v1H4v-1H2v-2H1V4h1V2h2zm0 2v1H3v8h1v1h8v-1h1V4h-1V3zm1 2h6v3H9v2H7V7h2V6H5zm2 6h2v1H7z',
  sound: 'M1 6h3l4-4v12l-4-4H1zm9-2h1v2h1v4h-1v2h-1zm3-3h1v2h1v2h1v6h-1v2h-1v2h-1z',
  mute: 'M1 6h3l4-4v12l-4-4H1zm9-1 2 2 2-2 1 1-2 2 2 2-1 1-2-2-2 2-1-1 2-2-2-2z',
  pin: 'M5 0h6v1h2v2h1v6h-2v2h-2v2H9v2H7v-2H6v-2H4V9H2V3h1V1h2zm1 4v4h4V4z',
  dice: 'M2 1h12v1h1v12h-1v1H2v-1H1V2h1zm1 2v2h2V3zm8 0v2h2V3zM7 7v2h2V7zm-4 4v2h2v-2zm8 0v2h2v-2z',
  bot: 'M7 0h2v3h4v2h2v8h-2v2H3v-2H1V5h2V3h4zM3 6v6h10V6zm2 1h2v3H5zm4 0h2v3H9z',
  down: 'M1 5h14L8 12z',
  fast: 'M0 2l8 6V2l8 6-8 6V8l-8 6z',
  reset: 'M2 1v4l3-3h6v1h2v2h2v7h-2v2h-2v1H5v-2H3v-2h3v1h5v-1h1V6h-1V5H6L4 7h3v2H0V1z',
  edit: 'M13 0l3 3-2 2-3-3zM10 3l3 3-8 8-5 1 1-5z',
  close: 'M2 1l6 6 6-6 2 2-6 6 5 5-2 2-5-5-5 5-2-2 5-5-6-6z',
  heart: 'M2 2h4v1h1v1h2V3h1V2h4v2h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2V9H0V4h2z',
  mana: 'M7 0h2v2h1v2h2v3h2v6h-2v2H4v-2H2V7h2V4h2V2h1z',
  blade: 'M12 1h3v3l-8 8 2 2-1 1-3-2-3 3-2-2 3-3-2-3 1-1 2 2z',
  pause: 'M3 2h4v12H3zm6 0h4v12H9z',
  play: 'M3 1l12 7-12 7z',
  crown: 'M0 3l5 4 3-6 3 6 5-4-2 9H2zm2 10h12v2H2z'
};

function icon(name) {
  const shape = name === 'crest'
    ? '<path fill="#f3a448" d="M1 2h3V1h8v1h3v8h-2v2h-2v2H9v2H7v-2H5v-2H3v-2H1z"/><path fill="#852942" d="M2 3h3V2h6v1h3v6h-2v2h-2v2H6v-2H4V9H2z"/><path fill="#d34946" d="M2 3h3V2h3v11H6v-2H4V9H2z"/><path fill="#ffefb0" d="M7 1h2v7h3v1H9v3H7V9H4V8h3z"/><path fill="#fff" d="M7 1h1v6H7z"/>'
    : `<path fill="currentColor" fill-rule="evenodd" d="${paths[name]}"/>`;

  return `<i><svg viewBox="0 0 16 16" aria-hidden="true">${shape}</svg></i>`;
}

module.exports = icon;
