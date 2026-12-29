const DISALLOWED_TAGS_RE =
  /<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|svg|math|link|meta|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>|<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|svg|math|link|meta|base)[^>]*\/?>/gi

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "hr",
  "code",
  "pre",
])

const SELF_CLOSING_TAGS = new Set(["br", "hr"])

/**
 * Checks whether a string looks like HTML authored in Tiptap rather than plain text / Markdown.
 */
export function isRichHtmlContent(content: string): boolean {
  return /<(p|h[1-6]|ul|ol|li|blockquote|strong|em|u|s|a|div|br)\b[^>]*>/i.test(
    content
  )
}

/**
 * Strips HTML tags and normalizes whitespace for plain-text previews/subtitles.
 */
export function stripHtmlTags(content: string): string {
  return content
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
}

function sanitizeHref(rawHref: string): string | null {
  const trimmed = rawHref.trim()
  if (!trimmed) return null
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:")
  ) {
    return trimmed.replace(/"/g, "&quot;")
  }
  return null
}

/**
 * Allowlist-based sanitizer for rich HTML produced by the Medusa Admin Tiptap editor.
 * Drops dangerous tags, inline event handlers, styles, and unsafe URI schemes.
 */
export function sanitizeRichHtml(html: string): string {
  if (!html) return ""

  // Remove entire content of dangerous container/void tags first
  const withoutDangerousBlocks = html
    .replace(DISALLOWED_TAGS_RE, "")
    .replace(/<!--[\s\S]*?-->/g, "")

  return withoutDangerousBlocks.replace(
    /<(\/?)([a-zA-Z0-9-]+)([^>]*)>/g,
    (_full, slash: string, rawTag: string, attrs: string) => {
      const tag = rawTag.toLowerCase()
      if (!ALLOWED_TAGS.has(tag)) {
        return ""
      }

      if (slash === "/") {
        return SELF_CLOSING_TAGS.has(tag) ? "" : `</${tag}>`
      }

      if (SELF_CLOSING_TAGS.has(tag)) {
        return `<${tag} />`
      }

      if (tag === "a") {
        const hrefMatch = attrs.match(
          /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i
        )
        const rawHref = hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? ""
        const safeHref = sanitizeHref(rawHref)
        if (!safeHref) {
          return "<a>"
        }
        return `<a href="${safeHref}" target="_blank" rel="noopener noreferrer nofollow">`
      }

      return `<${tag}>`
    }
  )
}
