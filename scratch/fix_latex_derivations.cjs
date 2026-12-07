const fs = require('fs');
const path = require('path');
const katex = require('katex');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');

// 1. Fix electricfieldandcharges.json
const efPath = path.join(dir, 'electricfieldandcharges.json');
let efText = fs.readFileSync(efPath, 'utf8');

console.log('Original efText size:', efText.length);

// Fix numerators with semicolons: \frac{1;}{ -> \frac{1}{, \frac{q;}{ -> \frac{q}{, \frac{Q;}{ -> \frac{Q}{
efText = efText.replace(/\\frac\{1;\}/g, '\\frac{1}');
efText = efText.replace(/\\frac\{q;\}/g, '\\frac{q}');
efText = efText.replace(/\\frac\{Q;\}/g, '\\frac{Q}');

// Fix *{...} subscripts to _{...}
// e.g. \vec{E}*{+} -> \vec{E}_{+}
// E*{+} -> E_{+}
// \vec{F}*{21} -> \vec{F}_{21}
// \hat{r}*{21} -> \hat{r}_{21}
// \vec{r}*{21} -> \vec{r}_{21}
// \vec{S}*{1} -> \vec{S}_{1}
// S*{1} -> S_{1}
// }*{21} -> }_{21}
// q*{1} -> q_{1}
// a*{0} -> a_{0}
// n*{0} -> n_{0}
// \epsilon*{0} -> \epsilon_{0}
// \\epsilon*{0} -> \epsilon_{0}
// \mathit{q}*{0} -> \mathit{q}_{0}
// \mathit{r}*{12} -> \mathit{r}_{12}
// \mathit{r}*{21} -> \mathit{r}_{21}
// \mathit{E}*{\text{medium}} -> \mathit{E}_{\text{medium}}
// \mathit{E}*{\text{vacuum}} -> \mathit{E}_{\text{vacuum}}
// \lim*{\mathit{q}*{0} \to 0} -> \lim_{q_{0} \to 0}
// \lim*{\mathit{q}_{0} \to 0} -> \lim_{q_{0} \to 0}
// \left[ -\cos\theta \right]*{\theta*{0}}^{\theta_{1}} -> \left[ -\cos\theta \right]_{\theta_{0}}^{\theta_{1}}

// Let's do comprehensive replacement of *{ with _{ when preceded by identifier, brace, bracket, or macro
efText = efText.replace(/(\\\w+|\w+|\}|\)|\])\*\{([^{}]+)\}/g, '$1_{$2}');
// In case of nested like \theta*{0} inside *{\theta*{0}}^{\theta_{1}}
efText = efText.replace(/(\\\w+|\w+|\}|\)|\])\*\{([^{}]+)\}/g, '$1_{$2}');

// Fix limit typo: \lim*{...} -> \lim_{...} or \lim_{q_0 \to 0}
efText = efText.replace(/\\lim\*\{/g, '\\lim_{');
efText = efText.replace(/\\\\epsilon/g, '\\epsilon');

// Let's check if there are remaining *{ in efText
const remainingEfStars = efText.match(/[^\s"'\\]+\*\{[^{}"]+\}/g);
console.log('Remaining *{ in electricfieldandcharges:', remainingEfStars);

fs.writeFileSync(efPath, efText, 'utf8');
console.log('Saved updated electricfieldandcharges.json');


// 2. Fix electrostaticpotentialandcapicitance.json
const epPath = path.join(dir, 'electrostaticpotentialandcapicitance.json');
let epText = fs.readFileSync(epPath, 'utf8');

console.log('Original epText size:', epText.length);

// Fix unescaped \frac that became \f
// In raw file: "\frac{1}{C_{s}} = \frac{1}{C_{1}}" -> "\frac{1}{C_{s}} = \\frac{1}{C_{1}}"
// or "\theta_{0} = \frac{\pi}{2}" -> "\theta_{0} = \\frac{\pi}{2}"
// Match (?<!\\)\frac
epText = epText.replace(/(?<!\\)\\frac/g, '\\\\frac');

// Fix *{...} subscripts
epText = epText.replace(/(\\\w+|\w+|\}|\)|\])\*\{([^{}]+)\}/g, '$1_{$2}');
epText = epText.replace(/(\\\w+|\w+|\}|\)|\])\*\{([^{}]+)\}/g, '$1_{$2}');

// Fix specific known typos:
// \left[ -\frac{1}{r'} \right]{\infty}^{r} -> \left[ -\frac{1}{r'} \right]_{\infty}^{r}
epText = epText.replace(/\\right\]\{\\infty\}\^\{r\}/g, '\\right]_{\\infty}^{r}');

// \frac{q}{4\pi\epsilon{0}} -> \frac{q}{4\pi\epsilon_{0}}
epText = epText.replace(/\\epsilon\{0\}/g, '\\epsilon_{0}');

// V{\text{final}} -> V_{\text{final}}
epText = epText.replace(/V\{\\text\{final\}\}/g, 'V_{\\text{final}}');

// Check remaining *{
const remainingEpStars = epText.match(/[^\s"'\\]+\*\{[^{}"]+\}/g);
console.log('Remaining *{ in electrostaticpotentialandcapicitance:', remainingEpStars);

fs.writeFileSync(epPath, epText, 'utf8');
console.log('Saved updated electrostaticpotentialandcapicitance.json');
