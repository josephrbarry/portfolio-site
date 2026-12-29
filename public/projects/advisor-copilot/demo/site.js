// Portfolio version: the suggested questions use Claude replies saved in saved.js. The engine calculates every figure live in the visitor's browser.
Copilot.interpretPrompt = (h, base, shown, q) => ({ part: 'read', q });
Copilot.explainPrompt = (h, q) => ({ part: 'explain', q });
window.claude = { use: name => name === 'sample'
  ? Promise.resolve({ json: async ({ part, q }) => { const s = window.SAVED_ANSWERS[q]; if (!s) throw new Error('not saved'); return structuredClone(s[part]); } })
  : Promise.reject(new Error('not connected')) };
