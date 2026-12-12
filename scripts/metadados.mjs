import { parse } from 'parse5';

// Read markup only. Never run scripts or follow links found in remote HTML.
export function metadata(html) {
  const fields = { alternate: [], icons: [], 'JSON-LD': [] };
  function visit(node) {
    const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
    if (node.tagName === 'html') fields.lang = attrs.lang;
    if (node.tagName === 'title') fields.title = node.childNodes[0]?.value;
    if (node.tagName === 'link' && attrs.rel === 'canonical') fields.canonical = attrs.href;
    if (node.tagName === 'link' && attrs.rel === 'alternate') fields.alternate.push(attrs.hreflang + '=' + attrs.href);
    if (node.tagName === 'link' && ['icon', 'apple-touch-icon'].includes(attrs.rel)) {
      fields.icons.push([attrs.rel, attrs.href, attrs.type, attrs.sizes]);
    }
    if (node.tagName === 'script' && attrs.type === 'application/ld+json') {
      try {
        fields['JSON-LD'].push(JSON.parse(node.childNodes[0]?.value));
      } catch {
        throw new Error('JSON-LD inválido');
      }
    }
    if (node.tagName === 'meta') {
      const key = attrs.name ?? attrs.property;
      if (['description', 'robots', 'googlebot'].includes(key) || /^(og|twitter):/.test(key)) fields[key] = attrs.content;
    }
    if (attrs['data-analytics']) fields.analytics = attrs['data-analytics'];
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(html));
  fields.alternate = fields.alternate.sort().join(' ');
  fields.icons = JSON.stringify(fields.icons);
  fields['JSON-LD'] = JSON.stringify(fields['JSON-LD']);
  fields.google = /googletagmanager\.com|google-analytics\.com|analytics_storage/.test(html);
  return fields;
}
