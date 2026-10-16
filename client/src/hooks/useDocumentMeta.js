import { useEffect } from 'react';

export const SITE_URL = 'https://www.palanikumaranvilas.com';

// Reads, sets and later restores one <meta>/<link> value so a page's tags
// don't leak onto the next page.
function upsert(selector, create, attr, value) {
  let el = document.head.querySelector(selector);
  const created = !el;
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  const previous = el.getAttribute(attr);
  el.setAttribute(attr, value);
  return () => {
    if (created) el.remove();
    else if (previous === null) el.removeAttribute(attr);
    else el.setAttribute(attr, previous);
  };
}

function meta(attr, key, content) {
  return upsert(
    `meta[${attr}="${key}"]`,
    () => {
      const el = document.createElement('meta');
      el.setAttribute(attr, key);
      return el;
    },
    'content',
    content,
  );
}

function canonical(href) {
  return upsert(
    'link[rel="canonical"]',
    () => {
      const el = document.createElement('link');
      el.setAttribute('rel', 'canonical');
      return el;
    },
    'href',
    href,
  );
}

/**
 * @param {object} opts
 * @param {string} [opts.title]
 * @param {string} [opts.description]
 * @param {string} [opts.path]   site-relative path for canonical / og:url, e.g. "/product/3"
 * @param {string} [opts.image]  site-relative or absolute image URL for social cards
 * @param {string} [opts.robots] e.g. "noindex"
 */
export function useDocumentMeta({ title, description, path, image, robots }) {
  useEffect(() => {
    const restore = [];
    const previousTitle = document.title;

    if (title) {
      document.title = title;
      restore.push(meta('property', 'og:title', title), meta('name', 'twitter:title', title));
    }
    if (description) {
      restore.push(
        meta('name', 'description', description),
        meta('property', 'og:description', description),
        meta('name', 'twitter:description', description),
      );
    }
    if (path) {
      const url = `${SITE_URL}${path}`;
      restore.push(canonical(url), meta('property', 'og:url', url));
    }
    if (image) {
      const url = image.startsWith('http') ? image : `${SITE_URL}${image}`;
      restore.push(meta('property', 'og:image', url), meta('name', 'twitter:image', url));
    }
    if (robots) {
      restore.push(meta('name', 'robots', robots));
    }

    return () => {
      document.title = previousTitle;
      restore.reverse().forEach((fn) => fn());
    };
  }, [title, description, path, image, robots]);
}
