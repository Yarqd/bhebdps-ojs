const { runTournament } = require('./src/arena');

const count = Number(process.argv[2] ?? 120);
const firstSeed = Number(process.argv[3] ?? 0);
const { wins, draws } = runTournament(count, firstSeed);
const ranking = [...wins].sort((first, second) => second[1] - first[1]);

console.log(`Турнир · бои №${firstSeed}–${firstSeed + count - 1} · ничьих ${draws}`);
console.table(ranking.map(([title, total]) => ({
  Персонаж: title,
  Победы: total,
  Доля: `${(total / count * 100).toFixed(1)}%`
})));
