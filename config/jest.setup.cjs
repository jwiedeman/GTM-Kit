/**
 * gtag commands (consent, config, ...) are pushed to the dataLayer as `arguments` objects,
 * because that is the only form gtm.js treats as a command. Tests are much easier to read
 * when they can state the expected command as an array literal, so teach Jest that an
 * Arguments object and an Array with the same contents are equal.
 */
const isArguments = (value) => Object.prototype.toString.call(value) === '[object Arguments]';

expect.addEqualityTesters([
  function argumentsEqualArray(a, b, customTesters) {
    const aIsArguments = isArguments(a);
    const bIsArguments = isArguments(b);

    if (aIsArguments === bIsArguments) {
      return undefined;
    }

    if (!Array.isArray(aIsArguments ? b : a)) {
      return undefined;
    }

    return this.equals(Array.from(a), Array.from(b), customTesters);
  }
]);
