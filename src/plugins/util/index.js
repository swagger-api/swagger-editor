import {
  generateRequestId,
  waitUntil,
  requestIdleCallback,
  cancelIdleCallback,
  createSafeActionWrapper,
} from './fn.js';
import stringifyYAML from './stringify-yaml.ts';

const UtilPlugin = () => ({
  fn: {
    generateRequestId,
    waitUntil,
    requestIdleCallback,
    cancelIdleCallback,
    stringifyYAML,
  },
});

export { createSafeActionWrapper };
export default UtilPlugin;
