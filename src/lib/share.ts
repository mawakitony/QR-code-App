export function canShareFiles(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function'
}

export async function shareFile(file: File, title: string, text?: string): Promise<boolean> {
  if (!canShareFiles()) return false
  try {
    if (navigator.canShare && !navigator.canShare({ files: [file] })) {
      await navigator.share({ title, text: text ?? title })
      return true
    }
    await navigator.share({ files: [file], title, text: text ?? title })
    return true
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return false
    throw error
  }
}
