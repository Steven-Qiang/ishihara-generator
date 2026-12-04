import antfu from '@antfu/eslint-config';

export default antfu(
  {
    isInEditor: false,
    typescript: true,
    formatters: true,
    stylistic: {
      indent: 2,
      quotes: 'single',
      semi: true,
    },
    ignores: ['dist/**', 'docs/**', 'node_modules/**'],
  },
  {
    rules: {
      'no-console': 'off',
      'ts/no-explicit-any': 'off',
      'ts/consistent-type-imports': 'off',
      'eqeqeq': ['off'],
      'test/no-import-node-test': 'off',
      'node/prefer-global/buffer': 'off',
      'padding-line-between-statements': [
        'warn',
        { blankLine: 'never', prev: 'import', next: 'import' },
      ],
    },
  },
  {
    files: ['**/*.md'],
    rules: {
      'style/no-multiple-empty-lines': 'off',
      'format/prettier': 'off',
    },
  },
);
