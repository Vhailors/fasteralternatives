module.exports = [
  {
    files: ["**/*.js"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
    linterOptions: { reportUnusedDisableDirectives: "off" },
    rules: Object.fromEntries(
      [
        "no-unused-vars", "no-undef", "no-empty", "no-dupe-keys", "no-const-assign", "no-cond-assign", "no-constant-condition",
        "no-debugger", "no-fallthrough", "no-redeclare", "no-self-assign", "no-unreachable", "no-unsafe-finally", "no-useless-escape",
        "use-isnan", "valid-typeof", "eqeqeq", "prefer-const", "no-var", "no-shadow",
      ].map((rule) => [rule, "error"]),
    ),
  },
];
