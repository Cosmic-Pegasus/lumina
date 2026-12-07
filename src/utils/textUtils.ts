/**
 * src/utils/textUtils.ts
 * Text formatting, sentence splitting into points, and LaTeX normalization for Lumina Physics.
 */

// Normalize over-escaped LaTeX strings from JSON
export const normalizeLatex = (text: string): string => {
  if (!text || typeof text !== 'string') return text || '';
  // Replace double backslashes with single backslash
  return text.replace(/\\\\/g, '\\');
};

/**
 * Splits continuous paragraph text into discrete point-wise sentences after full stops
 * or exclamation/question marks, while protecting:
 * - Abbreviations (e.g., i.e., etc., vs., al., Fig., approx., no., Dr., etc.)
 * - Decimal numbers (e.g., 3.14, 0.5, 10.5)
 * - Periods inside LaTeX formulas ($...$ or $$...$$)
 * - Periods inside LaTeX commands (\text{...}, \mathrm{...})
 */
export const splitIntoSentences = (text: string): string[] => {
  if (!text || typeof text !== 'string') return [];
  const trimmed = text.trim();
  if (!trimmed) return [];

  let protectedText = trimmed;
  const abbreviations = [
    { regex: /\be\.g\./gi, placeholder: '___EG___' },
    { regex: /\bi\.e\./gi, placeholder: '___IE___' },
    { regex: /\betc\./gi, placeholder: '___ETC___' },
    { regex: /\bvs\./gi, placeholder: '___VS___' },
    { regex: /\bal\./gi, placeholder: '___AL___' },
    { regex: /\bFig\./gi, placeholder: '___FIG___' },
    { regex: /\bapprox\./gi, placeholder: '___APPROX___' },
    { regex: /\bno\./gi, placeholder: '___NO___' },
    { regex: /\bviz\./gi, placeholder: '___VIZ___' },
    { regex: /\bcf\./gi, placeholder: '___CF___' },
    { regex: /\bDr\./gi, placeholder: '___DR___' },
    { regex: /\bMr\./gi, placeholder: '___MR___' },
    { regex: /\bMrs\./gi, placeholder: '___MRS___' },
    { regex: /\bProf\./gi, placeholder: '___PROF___' },
    { regex: /\b([A-Z])\./g, placeholder: '$1___DOT___' },
  ];

  for (const abb of abbreviations) {
    protectedText = protectedText.replace(abb.regex, abb.placeholder);
  }

  // Protect decimal numbers: e.g. 3.14, 0.5, 1.602
  protectedText = protectedText.replace(/(\d+)\.(\d+)/g, '$1___DECIMAL___$2');

  // Protect periods inside LaTeX: $...$ or $$...$$
  protectedText = protectedText.replace(/(\${1,2})([\s\S]*?)(\1)/g, (match, d1, math, d2) => {
    return d1 + math.replace(/\./g, '___MATHDOT___') + d2;
  });

  // Protect periods inside LaTeX commands like \text{...} or \mathrm{...}
  protectedText = protectedText.replace(/(\\[a-zA-Z]+\{[^}]*?\})/g, (match) => {
    return match.replace(/\./g, '___CMDDOT___');
  });

  // Split on newlines first if present, or split on punctuation followed by capital letter / math / quote
  const rawBlocks = protectedText.split(/\n+/);
  const sentences: string[] = [];

  for (const block of rawBlocks) {
    const cleanBlock = block.trim();
    if (!cleanBlock) continue;

    const regex = /([.!?]+["')\]}*]*)(?:\s+(?=[A-Z0-9$*\\<#_([A-Z]))/g;
    const parts = cleanBlock.split(regex);

    for (let i = 0; i < parts.length; i += 2) {
      const part = parts[i];
      const punct = parts[i + 1] || '';
      let sentence = (part + punct).trim();
      if (!sentence) continue;

      // Strip existing leading bullet markers if any
      sentence = sentence.replace(/^[-•*]\s+/, '').replace(/^\d+\.\s+/, '');

      // Restore placeholders
      sentence = sentence
        .replace(/___EG___/g, 'e.g.')
        .replace(/___IE___/g, 'i.e.')
        .replace(/___ETC___/g, 'etc.')
        .replace(/___VS___/g, 'vs.')
        .replace(/___AL___/g, 'al.')
        .replace(/___FIG___/g, 'Fig.')
        .replace(/___APPROX___/g, 'approx.')
        .replace(/___NO___/g, 'no.')
        .replace(/___VIZ___/g, 'viz.')
        .replace(/___CF___/g, 'cf.')
        .replace(/___DR___/g, 'Dr.')
        .replace(/___MR___/g, 'Mr.')
        .replace(/___MRS___/g, 'Mrs.')
        .replace(/___PROF___/g, 'Prof.')
        .replace(/___DOT___/g, '.')
        .replace(/___DECIMAL___/g, '.')
        .replace(/___MATHDOT___/g, '.')
        .replace(/___CMDDOT___/g, '.');

      sentences.push(sentence);
    }
  }

  return sentences.length > 0 ? sentences : [trimmed];
};
