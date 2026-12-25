import * as monaco from 'monaco-editor';

/**
 * Action types.
 */

export const EDITOR_DEREFERENCE_CONTENT_STARTED = 'editor_dereference_content_started';
export const EDITOR_DEREFERENCE_CONTENT_SUCCESS = 'editor_dereference_content_success';
export const EDITOR_DEREFERENCE_CONTENT_FAILURE = 'editor_dereference_content_failure';

/**
 * Action creators.
 */

export const dereferenceContentStarted = ({ content, baseURI, flatten, requestId }) => ({
  type: EDITOR_DEREFERENCE_CONTENT_STARTED,
  payload: content,
  meta: {
    baseURI,
    flatten,
    requestId,
  },
});

export const dereferenceContentSuccess = ({
  contentDereferenced,
  content,
  baseURI,
  flatten,
  requestId,
}) => ({
  type: EDITOR_DEREFERENCE_CONTENT_SUCCESS,
  payload: contentDereferenced,
  meta: { content, baseURI, flatten, requestId },
});

export const dereferenceContentFailure = ({ error, content, baseURI, flatten, requestId }) => {
  const errorMessage = error.message || 'Unknown error while dereferencing editor content';

  return {
    type: EDITOR_DEREFERENCE_CONTENT_FAILURE,
    payload: error,
    error: true,
    meta: { content, errorMessage, baseURI, flatten, requestId },
  };
};

/**
 * Async thunks.
 */

export const dereferenceContent =
  ({ content, baseURI, flatten = false }) =>
  async (system) => {
    const { editorActions, fn } = system;
    const requestId = fn.generateRequestId();

    editorActions.dereferenceContentStarted({ content, baseURI, flatten, requestId });

    try {
      const model = monaco.editor.getModels().find((m) => m.getValue() === content);
      const worker = await fn.getApiDOMWorker()(model.uri);
      const contentDereferenced = await worker.doDeref(model.uri.toString(), {
        baseURI: baseURI ?? globalThis.location.href,
        // flatten: external refs inlined, inline schemas moved to named components (OpenAPI only)
        ...(flatten ? { flatten: true } : {}),
      });

      return editorActions.dereferenceContentSuccess({
        contentDereferenced,
        content,
        baseURI,
        flatten,
        requestId,
      });
    } catch (error) {
      return editorActions.dereferenceContentFailure({
        error,
        content,
        baseURI,
        flatten,
        requestId,
      });
    }
  };
