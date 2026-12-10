import YAML from 'yaml';
import { describe, expect, test, vi } from 'vitest';

import { convertContentToYAML } from '../top-bar/actions/convert-content-to-yaml.js';
import stringifyYAML from '../util/stringify-yaml';
import { transformClipboardData } from './actions.js';

const createSystem = () => {
  const executeEdits = vi.fn();
  const system = {
    fn: { generateRequestId: () => 'request-id', stringifyYAML },
    editorSelectors: { selectEditor: () => ({ executeEdits }) },
    editorMonacoYAMLPasteActions: {
      transformClipboardDataStarted: vi.fn(),
      transformClipboardDataSuccess: vi.fn((arg) => arg),
      transformClipboardDataFailure: vi.fn((arg) => arg),
    },
    editorActions: {
      convertContentToYAMLStarted: vi.fn(),
      convertContentToYAMLSuccess: vi.fn((arg) => ({ payload: arg.contentYAML })),
      convertContentToYAMLFailure: vi.fn((arg) => ({ error: true, payload: arg.error })),
      convertContentToYAML: (text: string) => convertContentToYAML(text)(system),
    },
  };

  return { system, executeEdits };
};

const range = { startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 1 };

describe('transformClipboardData', () => {
  test.each([
    ['plain scalar', { a: 'x\ty' }],
    ['block scalar', { a: 'line1\n\tindented\nline3' }],
    ['block scalar with trailing newline', { a: 'line1\n\tindented\n' }],
    ['leading tab', { a: '\tx' }],
  ])('keeps tabs inside string values intact: %s', async (_name, value) => {
    const { system, executeEdits } = createSystem();

    await transformClipboardData({ text: JSON.stringify(value), range })(system);

    const [[, [{ text }]]] = executeEdits.mock.calls;
    expect(YAML.parse(text)).toEqual(value);
  });

  test('pads subsequent lines with spaces for indented paste', async () => {
    const { system, executeEdits } = createSystem();

    await transformClipboardData({
      text: '{"a":{"b":"x\\ty"}}',
      range: { ...range, startColumn: 5 },
    })(system);

    const [[, [{ text }]]] = executeEdits.mock.calls;
    expect(text).toBe('a:\n      b: x\ty\n    ');
  });
});
