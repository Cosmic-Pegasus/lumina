/**
 * Formula Utilities
 * Robust LaTeX and label normalization and formula deduplication.
 */

export function normalizeFormulaLatex(latex) {
    if (!latex) return '';
    return latex
        .replace(/\\\\/g, '\\')
        .replace(/\\left|\\right|\\,|\\;|\\!/g, '')
        .replace(/[\s\t\n\r]/g, '')
        .replace(/\{([a-zA-Z0-9])\}/g, '$1')
        .toLowerCase()
        .trim();
}

export function normalizeFormulaLabel(label) {
    if (!label) return '';
    return label
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .trim();
}

/**
 * Deduplicates an array of formula objects, merging duplicate entries into
 * the richest available representation (longest description, most variables,
 * highest frequency, condition list).
 *
 * @param {Array} formulas - Array of formula objects
 * @returns {Array} Deduplicated array of formulas
 */
export function deduplicateFormulas(formulas) {
    if (!Array.isArray(formulas)) return [];
    const seen = new Map();
    const result = [];

    for (const formula of formulas) {
        if (!formula || (!formula.latex && !formula.label)) continue;
        const normLatex = normalizeFormulaLatex(formula.latex);
        const normLabel = normalizeFormulaLabel(formula.label);

        let matchKey = null;
        for (const [key, existing] of seen.entries()) {
            const exLatex = normalizeFormulaLatex(existing.latex);
            const exLabel = normalizeFormulaLabel(existing.label);

            const latexMatch = normLatex && exLatex && (normLatex === exLatex);
            const labelMatch = normLabel && exLabel && (normLabel === exLabel);

            // Match if LaTeX is identical OR if label matches and LaTeX isn't conflicting
            if (latexMatch || (labelMatch && (!normLatex || !exLatex || normLatex === exLatex))) {
                matchKey = key;
                break;
            }
        }

        if (matchKey) {
            const existing = seen.get(matchKey);
            const merged = {
                ...existing,
                ...formula,
                description: (formula.description?.length || 0) > (existing.description?.length || 0)
                    ? formula.description
                    : existing.description,
                variables: (formula.variables?.length || 0) > (existing.variables?.length || 0)
                    ? formula.variables
                    : existing.variables,
                board_frequency: (formula.board_frequency === 'HIGH' || existing.board_frequency === 'HIGH')
                    ? 'HIGH'
                    : (formula.board_frequency === 'MEDIUM' || existing.board_frequency === 'MEDIUM')
                        ? 'MEDIUM'
                        : existing.board_frequency || formula.board_frequency,
                common_error: formula.common_error || existing.common_error,
                use_case: formula.use_case || existing.use_case,
                si_unit_of_result: formula.si_unit_of_result || existing.si_unit_of_result,
                conditions: (formula.conditions?.length || 0) > (existing.conditions?.length || 0)
                    ? formula.conditions
                    : existing.conditions,
            };
            seen.set(matchKey, merged);
            const idx = result.findIndex(r => r === existing);
            if (idx !== -1) result[idx] = merged;
        } else {
            const key = normLatex || normLabel;
            seen.set(key, formula);
            result.push(formula);
        }
    }
    return result;
}
