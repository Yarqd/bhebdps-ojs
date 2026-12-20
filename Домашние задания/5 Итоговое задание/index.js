const weapons = require('./src/weapons');
const characters = require('./src/characters');
const play = require('./src/battle');

module.exports = {
  ...weapons,
  ...characters,
  play
};
