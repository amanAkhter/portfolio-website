// plain-text teaser from admin-authored Tiptap HTML — good enough for a
// landing-page preview snippet, not a general-purpose sanitizer
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
