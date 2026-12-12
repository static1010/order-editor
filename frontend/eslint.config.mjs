import globals from 'globals';
import js from '@eslint/js';
import pluginImport from 'eslint-plugin-import';
import tsParser from '@typescript-eslint/parser';
import pluginTypescript from '@typescript-eslint/eslint-plugin';
import pluginJest from 'eslint-plugin-jest';
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['**/dist/*', '**/node_modules/*', '**/package-lock.json', 'webpack/*', 'eslint.config.mjs']),
  // Basic
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser, ...globals.jest } },
    rules: {
      ...js.configs.recommended.rules,
      'no-console': 'off',
      'no-param-reassign': 'warn',
      curly: 'error'
    }
  },
  // Typescript
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: { '@typescript-eslint': pluginTypescript },
    languageOptions: { parser: tsParser, parserOptions: { project: './tsconfig.json' } },
    rules: {
      'no-undef': 'off',
      ...pluginTypescript.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/consistent-type-imports': 'error'
    }
  },
  // Import
  {
    plugins: { import: pluginImport },
    settings: {
      'import/parsers': { '@typescript-eslint/parser': ['.ts', '.tsx'] },
      'import/resolver': { node: { extensions: ['.js', '.ts', '.tsx'] } }
    },
    rules: {
      'import/no-useless-path-segments': 'error',
      'import/order': [
        'error',
        { groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'object', 'type'] }
      ],
      'import/no-duplicates': 'error'
    }
  },
  // React
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { react: pluginReact, 'react-hooks': pluginReactHooks },
    settings: { react: { version: 'detect' } },
    rules: {
      ...pluginReact.configs.recommended.rules,
      ...pluginReactHooks.configs.recommended.rules,
      // Rule 2 in ../CLAUDE.md: components are function declarations
      'react/function-component-definition': [
        'error',
        { namedComponents: 'function-declaration', unnamedComponents: 'arrow-function' }
      ],
      'react/prop-types': 'off',
      'react/react-in-jsx-scope': 'off'
    }
  },
  // Jest
  {
    files: ['**/*.test.{ts,tsx}'],
    plugins: { jest: pluginJest },
    rules: { ...pluginJest.configs.recommended.rules }
  }
]);
