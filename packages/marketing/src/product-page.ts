import { translate, type Product } from '@froment/l10n';
import {
  defaultTreeAdapter as tree,
  html,
  parse,
  serialize,
  type DefaultTreeAdapterTypes,
} from 'parse5';

type Element = DefaultTreeAdapterTypes.Element;
type Parent = DefaultTreeAdapterTypes.ParentNode;

function find(parent: Parent, tag: string, token?: string): Element | undefined {
  for (const node of parent.childNodes) {
    if (!tree.isElementNode(node)) continue;
    if (node.tagName === tag && (!token || attribute(node, 'class')?.split(/\s+/).includes(token)))
      return node;
    const match = find(node, tag, token);
    if (match) return match;
  }
  return undefined;
}

function attribute(node: Element, key: string) {
  return node.attrs.find(({ name }) => name === key)?.value;
}

function element(tag: string, attributes: Record<string, string> = {}) {
  return tree.createElement(
    tag,
    html.NS.HTML,
    Object.entries(attributes).map(([name, value]) => ({ name, value })),
  );
}

function screenshot(body: Element, product: Product, lang: 'fr' | 'en') {
  // Leave interactive galleries and theme selectors under the product's control.
  const slot =
    product.id === 'ivoire' ? find(body, 'section', 'duo') : find(body, 'figure', 'wide');
  if (!slot) return;
  const link = find(slot, 'a');
  const image = link && find(link, 'img');
  if (!image || !link) return;
  const src = attribute(image, 'src');
  if (!src || attribute(link, 'href') !== src) return;
  link.attrs = link.attrs.filter(({ name }) => name !== 'href' && name !== 'aria-label');
  link.attrs.push({ name: 'href', value: product.screenshot });
  image.attrs = image.attrs.filter(
    ({ name }) => !['src', 'srcset', 'sizes', 'width', 'height', 'alt'].includes(name),
  );
  image.attrs.push(
    { name: 'src', value: product.screenshot },
    { name: 'width', value: String(product.width) },
    { name: 'height', value: String(product.height) },
    { name: 'alt', value: translate(lang, product.caption) },
  );
  const caption = find(slot, 'figcaption');
  if (caption) {
    caption.childNodes = [];
    tree.insertText(caption, translate(lang, product.caption));
  }
}

export function productPage(source: string, product: Product, page: string): string {
  if (!/<body\b/i.test(source)) return source;
  const document = parse(source);
  const root = find(document, 'html');
  const head = find(document, 'head');
  const body = find(document, 'body');
  if (!root || !head || !body) return source;
  const lang = attribute(root, 'lang')?.startsWith('fr') ? 'fr' : 'en';
  const header = find(body, 'header');
  if (!header) return source;
  const brand = find(header, 'a', 'brand');
  const nav = find(header, 'nav');
  const target = brand ?? nav;
  if (!target?.parentNode) return source;
  const back = element('a', {
    class: 'fs-catalogue',
    href: `/${lang}`,
    'aria-label': translate(lang, 'home.publisher'),
  });
  tree.appendChild(
    back,
    element('img', { src: '/brand/icon-192.png', width: '26', height: '26', alt: '' }),
  );
  const label = element('span');
  tree.insertText(label, translate(lang, 'home.publisher'));
  tree.appendChild(back, label);
  const path = element('div', { class: brand ? 'fs-path' : 'fs-publisher' });
  tree.insertBefore(target.parentNode, path, target);
  tree.appendChild(path, back);
  if (brand) {
    tree.detachNode(brand);
    tree.appendChild(path, brand);
  }
  tree.appendChild(head, element('link', { rel: 'stylesheet', href: '/product.css' }));
  if (!page) screenshot(body, product, lang);
  return serialize(document);
}
