/** @type {import('@commitlint/types').UserConfig} */
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // One-line titles only: no body, no footer.
    'body-empty': [2, 'always'],
    'footer-empty': [2, 'always'],
    // Concise conventional titles.
    'header-max-length': [2, 'always', 72],
    // A scope is required and must be lowercase kebab-case
    // (e.g. a skill name, or repo/authoring/docs/ci).
    'scope-case': [2, 'always', 'kebab-case'],
    'scope-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
  },
};
