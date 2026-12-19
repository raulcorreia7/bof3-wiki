// Reading helpers: sticky scroll wrappers for tables, semantic inline code tags,
// source-line styling, and heading copy-link feedback.
(() => {
  const DATA_HEADERS = new Set([
    'offset', 'address', 'size', 'type', 'bits', 'id', 'value', 'values', 'stride', 'count',
    'range', 'bytes', 'entry size', 'slot', 'mask', 'substate', 'mode', 'entries', 'selector',
  ]);

  for (const table of document.querySelectorAll('.sl-markdown-content table')) {
    if (table.closest('.table-wrap')) continue;
    const box = document.createElement('div');
    box.className = 'table-wrap';
    table.replaceWith(box);
    box.appendChild(table);
    const head = table.querySelector('thead tr');
    if (!head) continue;
    const marks = [...head.children].map((cell) => DATA_HEADERS.has(cell.textContent.trim().toLowerCase()));
    for (const row of table.querySelectorAll('tbody tr')) {
      [...row.children].forEach((cell, i) => {
        if (marks[i]) cell.classList.add('col-data');
      });
    }
  }

  // Classify hex literals, PSX addresses, image@0xADDR symbols, C width types, and evidence tags.
  const HEX_RE = /^[+-]?0x[0-9A-Fa-f]{1,8}(?:\s*(?:\.\.|-)\s*[+-]?0x[0-9A-Fa-f]{1,8})?$/;
  const SYM_RE = /^(?:[A-Za-z0-9_]+\s*\()?(?:exe|emi)\/[A-Za-z0-9_/.-]+@0x[0-9A-Fa-f]+\)?$/;
  const TYPE_RE = /^(?:[us](?:8|16|32|64)|char)(?:\s*\*|\[[^\]]+\])?$/;

  for (const code of document.querySelectorAll('.sl-markdown-content code')) {
    if (code.closest('pre, .expressive-code, .not-content')) continue;
    const text = code.textContent.trim();
    if (text === '[inferred]') {
      code.dataset.code = 'tag-inferred';
    } else if (text === '[unknown]') {
      code.dataset.code = 'tag-unknown';
    } else if (HEX_RE.test(text)) {
      code.dataset.code = 'addr';
    } else if (SYM_RE.test(text)) {
      code.dataset.code = 'sym';
    } else if (TYPE_RE.test(text)) {
      code.dataset.code = 'type';
    }
  }

  // Mark "Source: ..." citations immediately under C struct blocks.
  for (const p of document.querySelectorAll('.sl-markdown-content p')) {
    if (p.firstChild?.nodeType === Node.TEXT_NODE && p.firstChild.nodeValue.startsWith('Source: ')) {
      p.classList.add('wiki-source-line');
    }
  }

  for (const link of document.querySelectorAll('.sl-markdown-content .sl-anchor-link')) {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href) return;
      const url = location.origin + location.pathname + href;
      history.replaceState(null, '', href);
      event.preventDefault();
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(url).then(() => {
        link.dataset.copied = '';
        setTimeout(() => delete link.dataset.copied, 1500);
      }, () => {});
    });
  }
})();
