import { readFile, glob } from 'node:fs/promises';

const violations = [];
for await (const file of glob(['src/**/*.{ts,html}', 'index.html', 'public/**/*.svg'])) {
  const source = await readFile(file, 'utf8');
  if (/\sstyle\s*=|\.style\s*[.[]|<style\b|setAttribute\(\s*['"]style/i.test(source)) {
    violations.push(file);
  }
}
const css = await readFile('src/style.css', 'utf8');
if (/^\s*[^@\s/{}][^{;]*\{/m.test(css)) violations.push('src/style.css: non-token CSS rule');
if (violations.length) {
  console.error(`Style guardrail failed:\n${violations.join('\n')}`);
  process.exit(1);
}
console.log('Style guardrail passed: utilities and theme tokens only; no inline styles.');
