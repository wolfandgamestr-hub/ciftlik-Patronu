const cp = require('child_process');
const sh = (c) => cp.execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const sv = require(sh('npm root -g') + '/npm/node_modules/semver');
function pick(pkg) {
  let vers = JSON.parse(sh('npm view ' + pkg + ' versions --json')).filter(function (v) { return !sv.prerelease(v); });
  console.log(pkg + ' surumleri (son 8): ' + vers.slice(-8).join(', '));
  vers.reverse();
  for (let i = 0; i < vers.length && i < 25; i++) {
    let pd = {};
    try { const r = sh('npm view ' + pkg + '@' + vers[i] + ' peerDependencies --json'); pd = r ? JSON.parse(r) : {}; } catch (e) {}
    const c = pd['@capacitor/core'];
    console.log('  ' + vers[i] + ' capacitor/core: ' + (c || '-') + ' firebase: ' + (pd.firebase || '-'));
    if (!c || sv.intersects(c, '^9.0.0')) return { v: vers[i], fb: pd.firebase || '' };
  }
  return null;
}
const out = [];
['@capacitor-firebase/authentication', '@capacitor-firebase/firestore'].forEach(function (p) {
  const r = pick(p);
  if (!r) { console.log('UYGUN SURUM YOK: ' + p); process.exit(2); }
  out.push(p + '@' + r.v);
  if (r.fb && out.indexOf('firebase@' + r.fb) < 0) out.push('firebase@' + r.fb);
});
console.log('KURULACAK: ' + out.join(' '));
require('fs').writeFileSync('picked.txt', out.map(function (x) { return '"' + x + '"'; }).join(' '));
