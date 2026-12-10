import { describe, expect, test, vi } from 'vitest';

import stringifyYAML from '../../util/stringify-yaml';
import { convertContentToJSON } from './convert-content-to-json.js';
import { convertContentToYAML } from './convert-content-to-yaml.js';

const MAX_INT64 = '9223372036854775807';
const MIN_INT64 = '-9223372036854775808';

const createSystem = () => ({
  fn: { generateRequestId: () => 'request-id', stringifyYAML },
  editorActions: {
    convertContentToJSONStarted: vi.fn(),
    convertContentToJSONSuccess: vi.fn((arg) => arg),
    convertContentToJSONFailure: vi.fn((arg) => arg),
    convertContentToYAMLStarted: vi.fn(),
    convertContentToYAMLSuccess: vi.fn((arg) => arg),
    convertContentToYAMLFailure: vi.fn((arg) => arg),
  },
});

describe('convertContentToJSON', () => {
  test('keeps int64 boundaries exact for YAML input', async () => {
    const system = createSystem();
    const content = `max: ${MAX_INT64}\nmin: ${MIN_INT64}\nsmall: 1\n`;

    await convertContentToJSON(content)(system);

    const { contentJSON } = system.editorActions.convertContentToJSONSuccess.mock.calls[0][0];
    expect(contentJSON).toContain(`"max": ${MAX_INT64}`);
    expect(contentJSON).toContain(`"min": ${MIN_INT64}`);
    expect(contentJSON).toContain('"small": 1');
  });

  test('keeps int64 boundaries exact for JSON input', async () => {
    const system = createSystem();
    const content = `{"max": ${MAX_INT64}, "min": ${MIN_INT64}}`;

    await convertContentToJSON(content)(system);

    const { contentJSON } = system.editorActions.convertContentToJSONSuccess.mock.calls[0][0];
    expect(contentJSON).toContain(`"max": ${MAX_INT64}`);
    expect(contentJSON).toContain(`"min": ${MIN_INT64}`);
  });
});

describe('convertContentToYAML', () => {
  test('keeps int64 boundaries exact for JSON input', async () => {
    const system = createSystem();
    const content = `{"max": ${MAX_INT64}, "min": ${MIN_INT64}}`;

    await convertContentToYAML(content)(system);

    const { contentYAML } = system.editorActions.convertContentToYAMLSuccess.mock.calls[0][0];
    expect(contentYAML).toBe(`max: ${MAX_INT64}\nmin: ${MIN_INT64}\n`);
  });
});
