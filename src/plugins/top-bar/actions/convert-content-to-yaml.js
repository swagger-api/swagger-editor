import YAML from 'yaml';

import stringifyYAML from '../../util/stringify-yaml.ts';

/**
 * Action types.
 */

export const EDITOR_CONVERT_CONTENT_TO_YAML_STARTED = 'editor_convert_content_to_yaml_started';
export const EDITOR_CONVERT_CONTENT_TO_YAML_SUCCESS = 'editor_convert_content_to_yaml_success';
export const EDITOR_CONVERT_CONTENT_TO_YAML_FAILURE = 'editor_convert_content_to_yaml_failure';

/**
 * Action creators.
 */

export const convertContentToYAMLStarted = ({ content, requestId }) => ({
  type: EDITOR_CONVERT_CONTENT_TO_YAML_STARTED,
  payload: content,
  meta: {
    requestId,
  },
});

export const convertContentToYAMLSuccess = ({ contentYAML, content, requestId }) => ({
  type: EDITOR_CONVERT_CONTENT_TO_YAML_SUCCESS,
  payload: contentYAML,
  meta: { content, requestId },
});

export const convertContentToYAMLFailure = ({ error, content, requestId }) => {
  const errorMessage = error.message || 'Unknown error while converting editor content to JSON';

  return {
    type: EDITOR_CONVERT_CONTENT_TO_YAML_FAILURE,
    payload: error,
    error: true,
    meta: { content, errorMessage, requestId },
  };
};

/**
 * Async thunks.
 */

export const convertContentToYAML = (content) => async (system) => {
  const { editorActions, fn } = system;
  const requestId = fn.generateRequestId();

  editorActions.convertContentToYAMLStarted({ content, requestId });

  try {
    // intAsBigInt keeps integers beyond Number.MAX_SAFE_INTEGER (e.g. int64) exact
    // uniqueKeys: false keeps JSON.parse behavior for repeated keys (last one wins)
    const contentObject = YAML.parse(content, { intAsBigInt: true, uniqueKeys: false });
    const contentYAMLString = stringifyYAML(contentObject);

    return editorActions.convertContentToYAMLSuccess({
      contentYAML: contentYAMLString,
      content,
      requestId,
    });
  } catch (error) {
    return editorActions.convertContentToYAMLFailure({ error, content, requestId });
  }
};
