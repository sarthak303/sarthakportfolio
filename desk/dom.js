/** Small element builder: el('button', { type: 'button', onclick }, 'Text', child). */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name in node) node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

/** Copy content out of the simple page. Ids are dropped so they stay unique. */
export function copyOf(node) {
  const copy = node.cloneNode(true);
  copy.removeAttribute('id');
  for (const child of copy.querySelectorAll('[id]')) child.removeAttribute('id');
  for (const link of copy.querySelectorAll('a[href^="http"]')) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  return copy;
}
