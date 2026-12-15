export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'at-rule-no-unknown': [true, { ignoreAtRules: ['plugin', 'theme'] }],
    'import-notation': null,
    'color-hex-length': null,
    'custom-property-empty-line-before': null,
  },
};
