import YAML from 'yaml';

/**
 * Action types.
 */

export const EDITOR_CONVERT_CONTENT_TO_JSON_STARTED = 'editor_convert_content_to_json_started';
export const EDITOR_CONVERT_CONTENT_TO_JSON_SUCCESS = 'editor_convert_content_to_json_success';
export const EDITOR_CONVERT_CONTENT_TO_JSON_FAILURE = 'editor_convert_content_to_json_failure';

/**
 * Action creators.
 */

export const convertContentToJSONStarted = ({ content, requestId }) => ({
  type: EDITOR_CONVERT_CONTENT_TO_JSON_STARTED,
  payload: content,
  meta: {
    requestId,
  },
});

export const convertContentToJSONSuccess = ({ contentJSON, content, requestId }) => ({
  type: EDITOR_CONVERT_CONTENT_TO_JSON_SUCCESS,
  payload: contentJSON,
  meta: { content, requestId },
});

export const convertContentToJSONFailure = ({ error, content, requestId }) => {
  const errorMessage = error.message || 'Unknown error while converting editor content to JSON';

  return {
    type: EDITOR_CONVERT_CONTENT_TO_JSON_FAILURE,
    payload: error,
    error: true,
    meta: { content, errorMessage, requestId },
  };
};

/**
 * Async thunks.
 */

export const convertContentToJSON = (content) => async (system) => {
  const { editorActions, fn } = system;
  const requestId = fn.generateRequestId();

  editorActions.convertContentToJSONStarted({ content, requestId });

  try {
    // intAsBigInt + JSON.rawJSON keep integers beyond Number.MAX_SAFE_INTEGER (e.g. int64) exact
    const contentObject = YAML.parse(content, { intAsBigInt: true, merge: true });
    const contentJSONString = JSON.stringify(
      contentObject,
      (key, value) => (typeof value === 'bigint' ? JSON.rawJSON(value.toString()) : value),
      2
    );

    return editorActions.convertContentToJSONSuccess({
      contentJSON: contentJSONString,
      content,
      requestId,
    });
  } catch (error) {
    return editorActions.convertContentToJSONFailure({ error, content, requestId });
  }
};
