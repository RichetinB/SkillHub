export default {
  '*.{js,mjs,cjs,ts,tsx}': [
    'eslint --flag v10_config_lookup_from_file --fix --max-warnings=0',
    'prettier --write',
  ],
  '*.{json,md,yaml,yml,css,scss,html}': 'prettier --write',
};
