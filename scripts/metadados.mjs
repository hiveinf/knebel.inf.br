import { parse } from 'parse5';

// Read markup only. Never run scripts or follow links found in remote HTML.
function readPage(html, fields, readDetails) {
  function visit(node) {
    if (node.tagName) {
      const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
      if (node.tagName === 'html') fields.lang = attrs.lang;
      if (node.tagName === 'link' && attrs.rel === 'canonical') fields.canonical = attrs.href;
      readDetails?.(node, attrs);
    }
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(html));
}

export function pageIdentity(html) {
  const fields = {};
  readPage(html, fields);
  return fields;
}

export function metadata(html) {
  const fields = { alternate: [], icons: [], 'JSON-LD': [], recursos: [], scripts: [] };
  readPage(html, fields, (node, attrs) => {
    if (node.tagName === 'title') fields.title = node.childNodes[0]?.value;
    if (node.tagName === 'link' && attrs.rel === 'manifest') fields.manifest = attrs.href;
    if (node.tagName === 'link' && attrs.rel === 'alternate') fields.alternate.push(attrs.hreflang + '=' + attrs.href);
    if (node.tagName === 'link' && ['icon', 'apple-touch-icon'].includes(attrs.rel)) {
      fields.icons.push([attrs.rel, attrs.href, attrs.type, attrs.sizes]);
    }
    if (node.tagName === 'link' && ['stylesheet', 'preload'].includes(attrs.rel) && attrs.href?.startsWith('/_astro/')) {
      fields.recursos.push(attrs.href);
    }
    if (node.tagName === 'script' && attrs.src?.startsWith('/_astro/')) fields.recursos.push(attrs.src);
    if (node.tagName === 'script' && !attrs.src && (!attrs.type || attrs.type === 'module')) {
      fields.scripts.push(node.childNodes[0]?.value.trim());
    }
    if (node.tagName === 'script' && attrs.type === 'application/ld+json') {
      try {
        fields['JSON-LD'].push(JSON.parse(node.childNodes[0]?.value));
      } catch {
        throw new Error('JSON-LD inválido');
      }
    }
    if (node.tagName === 'meta') {
      const key = (attrs.name ?? attrs.property)?.toLowerCase();
      if (key && (['description', 'robots', 'googlebot'].includes(key) || /^(og|twitter):/.test(key))) {
        fields[key] = attrs.content;
      }
    }
    if (attrs['data-analytics']) fields.analytics = attrs['data-analytics'];
  });
  fields.alternate.sort();
  fields.google = /googletagmanager\.com|google-analytics\.com|analytics_storage/.test(html);
  return fields;
}
