import globals from 'globals';
import js from '@eslint/js';
import pluginImport from 'eslint-plugin-import';
import tsParser from '@typescript-eslint/parser';
import pluginTypescript from '@typescript-eslint/eslint-plugin';
import pluginJest from 'eslint-plugin-jest';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['**/dist/*', '**/test-data/*', '**/node_modules/*', '**/package-lock.json']),
  // Basic
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser, ...globals.jest } },
    rules: {
      ...js.configs.recommended.rules,
      'max-len': 'off',
      radix: 'off',
      'no-console': 'off',
      camelcase: 'off',
      'class-methods-use-this': 'off',
      'no-return-assign': 'off',
      'no-useless-constructor': 'off',
      'no-param-reassign': 'warn',
      curly: 'error'
    }
  },
  // Typescript
  {
    files: ['**/*.ts'],
    plugins: { '@typescript-eslint': pluginTypescript },
    languageOptions: { parser: tsParser, parserOptions: { project: './tsconfig.json' } },
    rules: {
      'no-undef': 'off',
      ...pluginTypescript.configs.recommended.rules,
      '@typescript-eslint/ban-ts-comment': 'warn',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/consistent-type-imports': 'error'
    }
  },
  // Import
  {
    plugins: {
      import: pluginImport
    },
    settings: {
      'import/default': 'error',
      'import/extensions': ['.js', '.ts'],
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts']
      },
      'import/resolver': {
        node: {
          extensions: ['.js', '.ts']
        }
      }
    },
    rules: {
      'import/no-extraneous-dependencies': 'off',
      'import/no-useless-path-segments': 'error',
      'import/prefer-default-export': 'off',
      'import/default': 'error',
      'import/export': 'error',
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'object', 'type']
        }
      ],
      'import/no-duplicates': 'error',
      'import/extensions': [
        'error',
        'ignorePackages',
        {
          js: 'never',
          ts: 'never'
        }
      ]
    }
  },
  // Jest
  {
    files: ['**/*.test.{js,ts}', '**/*.spec.{js,ts}'],
    plugins: {
      jest: pluginJest
    },
    rules: {
      ...pluginJest.configs.recommended.rules,
      'jest/no-done-callback': 'off',
      'jest/no-conditional-expect': 'warn'
    }
  }
]);
