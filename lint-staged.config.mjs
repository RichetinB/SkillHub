export default {
  '*.{js,mjs,cjs,ts,tsx}': ['eslint --fix --max-warnings=0', 'prettier --write'],
  '*.{json,md,yaml,yml,css,scss,html}': 'prettier --write',
};
