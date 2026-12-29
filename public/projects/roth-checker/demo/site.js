// Portfolio version: runs the saved examples only. Everything happens in the visitor's browser.
window.claude = { use: name => name === 'downloads'
  ? Promise.resolve({ save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/html' })); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } })
  : Promise.reject(new Error('not connected')) };
document.addEventListener('DOMContentLoaded', () => { for (const id of ['advice', 'client']) document.getElementById(id).readOnly = true; });
