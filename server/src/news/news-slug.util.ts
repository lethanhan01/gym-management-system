/**
 * Chuyển tiêu đề tiếng Việt có dấu thành slug URL-safe (a-z, 0-9, '-').
 */
export function slugifyNewsTitle(title: string, maxLength = 150): string {
  const normalized = title
    .trim()
    .replace(/[Đđ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/g, '')

  return normalized || 'tin-tuc'
}
