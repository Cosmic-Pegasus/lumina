const fs = require('fs');
const path = require('path');

for (const f of ['electricfieldandcharges.json', 'electrostaticpotentialandcapicitance.json']) {
  const p = path.join(__dirname, '../src/data/Boards/Physics/Derivations', f);
  let text = fs.readFileSync(p, 'utf8');

  // Fix triple backslashes before any letter: e.g. \\\epsilon -> \\epsilon
  text = text.replace(/\\\\\\([a-zA-Z])/g, '\\\\$1');

  // Fix single backslash before known LaTeX macros
  const macros = [
    'frac', 'theta', 'text', 'tau', 'pi', 'epsilon', 'vec', 'hat', 'oint', 'int',
    'sum', 'approx', 'gg', 'll', 'left', 'right', 'lim', 'cos', 'sin', 'tan',
    'alpha', 'beta', 'lambda', 'mu', 'sigma', 'omega', 'phi', 'Delta', 'partial',
    'quad', 'qquad', 'cdot', 'times', 'perp', 'mathit', 'infty', 'to', 'circ', 'sqrt'
  ];
  
  for (const m of macros) {
    const reg = new RegExp('(?<!\\\\)\\\\' + m, 'g');
    text = text.replace(reg, '\\\\' + m);
  }

  fs.writeFileSync(p, text, 'utf8');

  try {
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    console.log(f, 'SUCCESSFULLY PARSED as JSON! Items:', Array.isArray(obj) ? obj.length : Object.keys(obj));
  } catch (e) {
    console.error(f, 'ERROR:', e.message);
  }
}
