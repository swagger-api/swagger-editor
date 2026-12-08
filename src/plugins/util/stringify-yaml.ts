import YAML, { Scalar, isPair, isScalar } from 'yaml';

/**
 * Stringifies a value to YAML and double-quotes literal `<<` keys,
 * so merge-aware parsers don't treat them as YAML merge keys.
 */
const stringifyYAML = (value: unknown): string => {
  const doc = new YAML.Document(value);

  YAML.visit(doc, {
    Pair(_key, pair) {
      if (isPair(pair) && isScalar(pair.key) && pair.key.value === '<<') {
        const key = pair.key as Scalar;
        key.type = Scalar.QUOTE_DOUBLE;
      }
    },
  });

  return doc.toString();
};

export default stringifyYAML;
