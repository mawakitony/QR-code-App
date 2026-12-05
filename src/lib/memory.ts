export function revokeObjectUrl(url: string | null | undefined): void {
  if (!url || !url.startsWith('blob:')) return
  try {
    URL.revokeObjectURL(url)
  } catch {
    // ignore
  }
}

export function revokeAll(urls: Array<string | null | undefined>): void {
  urls.forEach(revokeObjectUrl)
}
