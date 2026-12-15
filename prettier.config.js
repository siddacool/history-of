//  @ts-check

// Same rules as decor-classic, with two deliberate differences:
//  - endOfLine is 'lf' (not 'auto'): every file in the repo is LF, so a tool that writes CRLF fails the check
//  - the Svelte plugin formats *.svelte
/** @type {import('prettier').Config} */
const config = {
  singleQuote: true,
  semi: true,
  tabWidth: 2,
  useTabs: false,
  trailingComma: 'all',
  printWidth: 100,
  bracketSameLine: false,
  arrowParens: 'always',
  endOfLine: 'lf',
  plugins: ['prettier-plugin-svelte'],
  overrides: [{ files: '*.svelte', options: { parser: 'svelte' } }],
};

export default config;
