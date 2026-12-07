function formatPlainChem(text) {
    if (!text) return text;
    let formatted = text;
    formatted = formatted.replace(/->/g, '→').replace(/\\equiv/g, '≡');
    const subs = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
    
    // Convert underscore subscripts like C_6H_5 -> C₆H₅, CH_3 -> CH₃
    formatted = formatted.replace(/_(\d+)/g, (match, p1) => {
        return p1.split('').map(c => subs[c] || c).join('');
    });

    // Convert numbers following letters or closing brackets to subscripts
    formatted = formatted.replace(/([a-zA-Z\)])(\d+)/g, (match, p1, p2) => {
        return p1 + p2.split('').map(c => subs[c] || c).join('');
    });

    return formatted;
}

console.log('1:', formatPlainChem('C_6H_5COCl (Benzoyl chloride)'));
console.log('2:', formatPlainChem('CH_3CHO (Ethanal)'));
console.log('3:', formatPlainChem('CH3CHO'));
console.log('4:', formatPlainChem('C6H5CHO'));
console.log('5:', formatPlainChem('C6H5COOH'));
console.log('6:', formatPlainChem('1,2-C6H4(COOH)2'));
console.log('7:', formatPlainChem('(CH3)2CO'));
console.log('8:', formatPlainChem('HOOC-CH2-COOH'));
