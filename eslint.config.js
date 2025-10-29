module.exports = {
  env: {
    node: true,
    es2021: true,
    jest: true
  },
  extends: ["eslint:recommended", "plugin:node/recommended"],
  parserOptions: {
    ecmaVersion: 12
  },
  rules: {
    semi: ["error", "always"],
    quotes: ["error", "single"],
    'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
    indent: ["error", 2],
    'node/no-unsupported-features/es-syntax': 0
  }
};
