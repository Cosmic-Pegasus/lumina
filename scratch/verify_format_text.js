import fs from 'fs';

const formatTextFile = fs.readFileSync('src/components/Chemistry/FormatText.jsx', 'utf-8');

console.log('Includes text prop in FormatText:', formatTextFile.includes('const rawContent = children !== undefined && children !== null ? children : text;'));
