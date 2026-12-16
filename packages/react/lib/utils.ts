export const copyToClipboard = (value: string) =>
  globalThis.navigator.clipboard.writeText(value);

const getElements = (doc: Document, tagName: string) => {
  return Array.from(doc.getElementsByTagName(tagName) || []);
};

export const sanitizeHTML = (content: string, opts?: {
  parser?: typeof DOMParser;
  serializer?: typeof XMLSerializer;
}) => {
  try {
    const parsed = new (opts?.parser || DOMParser)()
      .parseFromString(`<body>${content}</body>`, 'text/html');

    [
      'script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed',
      'video', 'audio', 'svg', 'math', 'template', 'noscript', 'base', 'link',
      'meta',
    ].forEach(t => {
      getElements(parsed, t).forEach(item => {
        if (item.parentNode) {
          item.parentNode.removeChild(item);
        }
      });
    });

    getElements(parsed, '*').forEach(item => {
      const tag = (item.localName || item.nodeName).toLowerCase();

      Array.from(item.attributes || []).forEach(({ name, value }) => {
        const attr = name.toLowerCase();
        const url = Array.from(value || '')
          .filter(c => c.charCodeAt(0) > 32)
          .join('')
          .toLowerCase();

        if (
          attr.startsWith('on') ||
          attr === 'srcdoc' ||
          /^(javascript|vbscript):/.test(url) ||
          (url.startsWith('data:') && !(tag === 'img' && attr === 'src'))
        ) {
          item.removeAttribute(name);
        }
      });
    });

    // Disable all links
    getElements(parsed, 'a').forEach(item => {
      if (item.hasAttribute('href')) {
        item.removeAttribute('href');
        item.removeAttribute('target');
        item.setAttribute('role', 'link');
      }
    });

    return new (opts?.serializer || XMLSerializer)()
      .serializeToString(parsed)
      .replace(/\sxmlns="[^"]*"/g, '');
  } catch (e) {
    console.error(e);

    return '';
  }
};
