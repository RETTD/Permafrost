/** Expo SDK 55 / Metro — wymaga Node >= 20.19.4 (m.in. Array.prototype.toReversed). */
const m = process.version.match(/^v(\d+)\.(\d+)\.(\d+)/);
if (!m) {
  process.exit(0);
}
const major = +m[1];
const minor = +m[2];
const patch = +m[3];
const ok =
  major > 20 || (major === 20 && minor > 19) || (major === 20 && minor === 19 && patch >= 4);
if (!ok) {
  console.error('\n  Expo wymaga Node >= 20.19.4. Masz: ' + process.version);
  console.error('  W tym katalogu:  nvm use');
  console.error('  (plik .nvmrc ustawia wersję 20+)\n');
  process.exit(1);
}
