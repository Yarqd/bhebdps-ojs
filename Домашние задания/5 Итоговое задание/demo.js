const { runBattle } = require('./src/arena');

const seed = Number(process.argv[2] ?? Date.now() % 4294967296);
runBattle(seed);
