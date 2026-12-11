import YAML from 'yaml';
import { describe, expect, test } from 'vitest';

import stringifyYAML from './stringify-yaml.ts';

describe('stringifyYAML', () => {
  test('quotes literal << keys so they survive merge-aware parsing', () => {
    const yaml = stringifyYAML({ p: { '<<': { t: 1 } } });

    expect(yaml).toContain('"<<"');
    expect(YAML.parse(yaml, { merge: true })).toEqual({ p: { '<<': { t: 1 } } });
  });

  test('keeps BigInt values exact', () => {
    expect(stringifyYAML({ n: 9223372036854775807n })).toBe('n: 9223372036854775807\n');
  });
});
