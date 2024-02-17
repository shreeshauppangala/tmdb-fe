/**
 * Configuration object for ESLint.
 * @module eslintConfig
 * @type {Object}
 * @property {Object} env - The environment settings for ESLint.
 * @property {boolean} env.browser - Indicates if the code is running in a browser environment.
 * @property {boolean} env.es2021 - Indicates if the code is using ECMAScript 2021 features.
 * @property {Array} extends - The list of ESLint configurations to extend.
 * @property {string} extends[0] - The configuration for the React plugin.
 * @property {string} extends[1] - The configuration for the @tanstack/eslint-plugin-query plugin.
 * @property {string} extends[2] -
 */
module.exports = {
  /**
   * The environment configuration object for ESLint.
   * @type {object}
   * @property {boolean} browser - Indicates whether the code is running in a browser environment.
   * @property {boolean} es2021 - Indicates whether the code is using ECMAScript 2021 features.
   */
  env: {
    /**
     * Indicates that the code is running in a browser environment.
     * @type {boolean}
     */
    browser: true,
    /**
     * Specifies that the code should be parsed as ECMAScript 2021 (ES12).
     * @type {boolean}
     */
    es2021: true,
  },
  /**
   * An array of ESLint configurations that extend the base configuration.
   * @extends 'plugin:react/recommended' - Extends the recommended rules for React.
   * @extends 'plugin:@tanstack/eslint-plugin-query/recommended' - Extends the recommended rules for @tanstack/eslint-plugin-query.
   * @extends 'airbnb' - Extends the Airbnb style guide rules.
   * @extends 'airbnb-typescript' - Extends the Airbnb style guide rules for TypeScript.
   * @extends 'prettier' - Extends the Prettier rules for code formatting.
   */
  extends: [
    /**
     * This is a configuration option for ESLint that enables the recommended rules for React.
     * @param {string} 'plugin:react/recommended' - The name of the ESLint plugin and the specific configuration to enable.
     * @returns None
     */
    'plugin:react/recommended',
    /**
     * This is a configuration setting for the "@tanstack/eslint-plugin-query" plugin.
     * It enables the recommended ruleset provided by the plugin.
     * @param {string} plugin - The name of the plugin to configure.
     * @returns The configuration setting for the plugin.
     */
    'plugin:@tanstack/eslint-plugin-query/recommended',
    /**
     * Returns the name of a popular vacation rental online marketplace.
     * @returns {string} - The name of the vacation rental online marketplace.
     */
    'airbnb',
    /**
     * Represents the 'airbnb-typescript' plugin.
     * @returns None
     */
    'airbnb-typescript',
    /**
     * Formats the given code using the Prettier code formatter.
     * @param {string} code - The code to format.
     * @returns The formatted code.
     */
    'prettier',
  ],
  /**
   * The parser used by TypeScript ESLint to parse TypeScript code.
   * @type {string}
   */
  parser: '@typescript-eslint/parser',
  /**
   * Configuration options for the parser used in the code.
   * @property {object} parserOptions - The options for the parser.
   * @property {object} parserOptions.ecmaFeatures - The ECMAScript features to enable.
   * @property {boolean} parserOptions.ecmaFeatures.jsx - Enable JSX syntax.
   * @property {number} parserOptions.ecmaVersion - The ECMAScript version to parse.
   * @property {string} parserOptions.sourceType - The source type of the code ('module' or 'script').
   * @property {string} parserOptions.project - The path to the TypeScript configuration file.
   */
  parserOptions: {
    /**
     * Specifies the ECMAScript features to enable for the code, including JSX.
     * @param {object} ecmaFeatures - The ECMAScript features configuration object.
     * @param {boolean} ecmaFeatures.jsx - Whether to enable JSX syntax.
     * @returns None
     */
    ecmaFeatures: {
      jsx: true,
    },
    /**
     * Specifies the ECMAScript version to be used for parsing the code.
     * @param {number} ecmaVersion - The ECMAScript version number.
     * @returns None
     */
    ecmaVersion: 14,
    /**
     * Specifies the type of JavaScript source code being parsed as a module.
     * @param {string} sourceType - The type of JavaScript source code being parsed.
     * @returns None
     */
    sourceType: 'module',
    /**
     * Specifies the path to the TypeScript configuration file for the project.
     * @type {string}
     */
    project: './tsconfig.json',
  },
  /**
   * An array of plugins used in the project.
   * @type {string[]}
   */
  plugins: ['react', '@typescript-eslint', '@tanstack/query', 'prefer-arrow', 'material-ui'],
  /**
   * Configuration object for ESLint rules.
   * @type {object}
   * @property {array} max-len - Specifies the maximum length of a line of code.
   * @property {array} react/jsx-wrap-multilines - Specifies how JSX elements should be wrapped across multiple lines.
   * @property {string} no-console - Specifies the error level for using console.log statements.
   * @property {string} react/react-in-jsx-scope - Specifies whether or not to enforce the use of React in JSX files.
   * @property {string} import/prefer-default-export - Specifies whether or not to prefer default exports in import statements.
   * @property {string} react/require-default-props - Specifies whether or not to require default
   */
  rules: {
    /**
     * ESLint rule configuration for 'max-len'.
     * @param {number} code - The maximum allowed length of a line of code.
     * @returns An ESLint rule configuration object.
     */
    'max-len': ['error', { code: 130 }],
    /**
     * Configures the ESLint rule 'react/jsx-wrap-multilines' with the specified options.
     * @param {string} arrow - The wrapping style for arrow functions. Can be 'parens' or 'ignore'.
     * @param {string} declaration - The wrapping style for function declarations. Can be 'parens' or 'ignore'.
     * @param {boolean} return - Whether to wrap the return statement in a multiline JSX expression.
     * @returns None
     */
    'react/jsx-wrap-multilines': [
      'error',
      /**
       * An object representing the formatting options for arrow functions and declarations.
       * @property {string} arrow - The style of parentheses to use for arrow functions. Possible values are "parens" or "no-parens".
       * @property {string} declaration - The style of parentheses to use for function declarations. Possible values are "parens" or "no-parens".
       * @property {boolean} return - Whether or not to include parentheses around the return statement in arrow functions.
       */
      { arrow: 'parens', declaration: 'parens', return: true },
    ],
    /**
     * Enforces the rule that disallows the use of console.log() statements in the code.
     * @returns {string} - The error message to display when console.log() is used.
     */
    'no-console': 'error',
    /**
     * Disables the 'react/react-in-jsx-scope' rule in ESLint configuration.
     * @returns None
     */
    'react/react-in-jsx-scope': 'off',
    /**
     * Disables the rule 'import/prefer-default-export' in ESLint configuration.
     * @returns None
     */
    'import/prefer-default-export': 'off',
    /**
     * Disables the rule 'react/require-default-props' in the ESLint configuration.
     * @returns None
     */
    'react/require-default-props': 'off',
    /**
     * Disables the "no-param-reassign" rule in ESLint for the current file.
     * This rule warns against reassigning function parameters, but it can be
     * disabled if necessary.
     * @returns None
     */
    'no-param-reassign': 0,
    /**
     * Disables the rule 'react/jsx-props-no-spreading' in the ESLint configuration.
     * This rule prevents the use of the spread operator (...) in JSX props.
     * @returns None
     */
    'react/jsx-props-no-spreading': 'off',
    /**
     * Disables the 'no-nested-ternary' rule in the ESLint configuration.
     * @returns None
     */
    'no-nested-ternary': 'off',
    /**
     * Disables the 'react/no-unstable-nested-components' rule in the ESLint configuration.
     * This rule warns against using unstable nested components in React.
     * @returns None
     */
    'react/no-unstable-nested-components': 'off',
    /**
     * Enforces the use of arrow functions instead of traditional function expressions for callbacks.
     * @param {string} 'prefer-arrow-callback' - The name of the rule being enforced.
     * @param {string} 'error' - The severity level of the rule.
     * @returns None
     */
    'prefer-arrow-callback': 'error',
    /**
     * Enforces the location of closing tags in JSX elements.
     * @param {string} 'react/jsx-closing-tag-location' - The name of the ESLint rule.
     * @param {string} 'error' - The severity level of the rule.
     * @returns None
     */
    'react/jsx-closing-tag-location': 'error',
    /**
     * Enforces the use of arrow functions instead of function expressions or declarations.
     * @param {string} 'prefer-arrow/prefer-arrow-functions' - The name of the rule.
     * @param {string} 'error' - The severity level of the rule.
     * @returns None
     */
    'prefer-arrow/prefer-arrow-functions': 'error',
    /**
     * Enforces a specific format for defining React function components.
     * @param {string} 'react/function-component-definition' - The rule to enforce.
     * @param {string[]} namedComponents - The allowed formats for named function components.
     * @param {string[]} unnamedComponents - The allowed formats for unnamed function components.
     * @returns An error if the defined function component does not match the specified format.
     */
    'react/function-component-definition': [
      'error',
      {
        namedComponents: ['arrow-function'],
        unnamedComponents: ['arrow-function'],
      },
    ],
    /**
     * Enforces the use of a key prop in React JSX elements.
     * @returns {string} 'error' - indicating that it is an error to not include a key prop.
     */
    'react/jsx-key': 'error',
    /**
     * Enforces restrictions on imports from specific patterns.
     * @param {string} 'error' - The severity level of the rule violation.
     * @param {object} patterns - An object containing the patterns to restrict imports from.
     * @returns None
     */
    'no-restricted-imports': [
      'error',
      {
        patterns: ['@mui/*/*'],
      },
    ],
  },
};
