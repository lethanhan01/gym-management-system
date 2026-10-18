export const fileService = {
  getFileUrl(fileId?: string | number | null): string | null {
    if (!fileId) return null
    return `/api/v1/files/${fileId}`
  },
}
