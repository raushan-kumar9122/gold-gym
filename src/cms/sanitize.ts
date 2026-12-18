import DOMPurify from 'dompurify';

const SAFE_URL_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];

/**
 * Validates that a dynamic href/src URL is either a relative path or an allowed safe protocol.
 * Blocks javascript:, vbscript:, and arbitrary data: URLs.
 */
export function isSafeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return SAFE_URL_PROTOCOLS.includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeHref(rawUrl: string, fallback = '#'): string {
  return isSafeUrl(rawUrl) ? rawUrl.trim() : fallback;
}

/**
 * Sanitizes rich text HTML produced by the Admin Text & Content Manager.
 * Strips scripts, iframes, objects, and inline event handlers.
 */
export function sanitizeRichText(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      'mark',
      'span',
      'ul',
      'ol',
      'li',
      'a',
      'h3',
      'h4',
      'blockquote',
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'style', 'class'],
    ALLOW_DATA_ATTR: false,
  });
}

/**
 * Sanitizes restricted admin-only Custom HTML sections.
 * Explicitly forbids scripts, event handlers, forms, objects, and unsafe embeds.
 */
export function sanitizeCustomHtml(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: [
      'div',
      'section',
      'article',
      'h2',
      'h3',
      'h4',
      'p',
      'span',
      'strong',
      'em',
      'u',
      'mark',
      'br',
      'hr',
      'ul',
      'ol',
      'li',
      'a',
      'img',
      'blockquote',
      'figure',
      'figcaption',
    ],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'target', 'rel', 'class', 'style'],
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'input', 'svg'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
    ALLOW_DATA_ATTR: false,
  });
}

/**
 * Strictly validates external YouTube or Vimeo embed URLs and returns a safe embed URL.
 * Rejects all other hosts and unsafe scripts.
 */
export function parseSafeVideoEmbed(
  rawUrl: string,
): { provider: 'youtube' | 'vimeo' | 'direct'; embedUrl: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/uploads/cms/') && /\.(mp4|webm)$/i.test(trimmed)) {
    return { provider: 'direct', embedUrl: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

    const host = parsed.hostname.toLowerCase();

    // YouTube allowlist
    if (host === 'youtu.be' || host === 'www.youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          provider: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${id}?rel=0`,
        };
      }
      return null;
    }

    if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
      let id = '';
      if (parsed.pathname.startsWith('/embed/')) {
        id = parsed.pathname.replace('/embed/', '').split('/')[0];
      } else if (parsed.pathname.startsWith('/shorts/')) {
        id = parsed.pathname.replace('/shorts/', '').split('/')[0];
      } else {
        id = parsed.searchParams.get('v') || '';
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return {
          provider: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${id}?rel=0`,
        };
      }
      return null;
    }

    // Vimeo allowlist
    if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
      const match = parsed.pathname.match(/\/(?:video\/)?(\d{5,15})/);
      if (match?.[1]) {
        return {
          provider: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${match[1]}`,
        };
      }
      return null;
    }

    // Direct HTTPS MP4/WEBM
    if (parsed.protocol === 'https:' && /\.(mp4|webm)(\?.*)?$/i.test(parsed.pathname)) {
      return { provider: 'direct', embedUrl: trimmed };
    }

    return null;
  } catch {
    return null;
  }
}

export function isValidHexColor(val: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(val.trim());
}
