import DOMPurify from 'isomorphic-dompurify'

export const useSanitizeHtml = () => {
  const sanitizeHtml = (html?: string | null) => {
    if (!html) return ''

    return DOMPurify.sanitize(html, {
      USE_PROFILES: { html: true },
    })
  }

  return { sanitizeHtml }
}
