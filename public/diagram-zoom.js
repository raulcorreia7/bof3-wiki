// Click or press Enter/Space on any Mermaid diagram to view it in a native modal dialog.
(() => {
  const frames = document.querySelectorAll('.sl-markdown-content pre.mermaid');
  if (!frames.length) return;

  let dialog = null;
  let body = null;

  const ensureDialog = () => {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'dz';
    dialog.setAttribute('aria-label', 'Diagram zoom view');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'dz-close';
    close.setAttribute('aria-label', 'Close');
    close.textContent = '×';
    close.onclick = () => dialog.close();
    body = document.createElement('div');
    body.className = 'dz-body';
    dialog.append(close, body);
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => body.replaceChildren());
    document.body.append(dialog);
    return dialog;
  };

  const open = (frame) => {
    const svg = frame.querySelector(':scope > svg');
    if (!svg) return;
    const copy = svg.cloneNode(true);
    const vb = svg.viewBox?.baseVal;
    const rect = svg.getBoundingClientRect();
    const w = vb?.width || rect.width || 600;
    const h = vb?.height || rect.height || 400;
    copy.removeAttribute('style');
    copy.setAttribute('width', String(w));
    copy.setAttribute('height', String(h));
    copy.setAttribute('aria-hidden', 'true');
    const dlg = ensureDialog();
    body.replaceChildren(copy);
    dlg.showModal();
  };

  for (const frame of frames) {
    frame.tabIndex = 0;
    frame.setAttribute('role', 'button');
    frame.setAttribute('aria-label', 'Expand diagram');
    frame.addEventListener('click', (e) => {
      if (!e.target.closest('a')) open(frame);
    });
    frame.addEventListener('keydown', (e) => {
      if (e.target === frame && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        open(frame);
      }
    });
  }
})();
