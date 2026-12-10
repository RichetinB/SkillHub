import nest from '@skillhub/eslint-config/nestjs';
import { defineConfig } from 'eslint/config';

export default defineConfig(nest, {
  languageOptions: {
    parserOptions: { tsconfigRootDir: import.meta.dirname },
  },
});
