import type { ScanFilter } from './types'

export function applyFilter(
  imageData: ImageData,
  filter: ScanFilter,
): ImageData {
  if (filter === 'original') return imageData

  const { data, width, height } = imageData
  const out = new ImageData(width, height)
  out.data.set(data)

  if (filter === 'grayscale') {
    for (let i = 0; i < out.data.length; i += 4) {
      const gray = 0.299 * out.data[i] + 0.587 * out.data[i + 1] + 0.114 * out.data[i + 2]
      out.data[i] = out.data[i + 1] = out.data[i + 2] = gray
    }
    return out
  }

  if (filter === 'enhanced') {
    const contrast = 1.35
    const brightness = 12
    for (let i = 0; i < out.data.length; i += 4) {
      for (let c = 0; c < 3; c += 1) {
        let value = out.data[i + c]
        value = (value - 128) * contrast + 128 + brightness
        out.data[i + c] = Math.max(0, Math.min(255, value))
      }
    }
    return out
  }

  // Document B&W — adaptive threshold (integral image)
  const gray = new Float32Array(width * height)
  for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
    gray[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
  }

  const integral = new Float32Array((width + 1) * (height + 1))
  for (let y = 1; y <= height; y += 1) {
    let rowSum = 0
    for (let x = 1; x <= width; x += 1) {
      rowSum += gray[(y - 1) * width + (x - 1)]
      integral[y * (width + 1) + x] = integral[(y - 1) * (width + 1) + x] + rowSum
    }
  }

  const radius = Math.max(8, Math.floor(Math.min(width, height) / 28))
  const t = 0.15

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const x1 = Math.max(0, x - radius)
      const y1 = Math.max(0, y - radius)
      const x2 = Math.min(width - 1, x + radius)
      const y2 = Math.min(height - 1, y + radius)
      const count = (x2 - x1 + 1) * (y2 - y1 + 1)
      const sum =
        integral[(y2 + 1) * (width + 1) + (x2 + 1)] -
        integral[y1 * (width + 1) + (x2 + 1)] -
        integral[(y2 + 1) * (width + 1) + x1] +
        integral[y1 * (width + 1) + x1]
      const mean = sum / count
      const value = gray[y * width + x]
      const bw = value < mean * (1 - t) ? 0 : 255
      const idx = (y * width + x) * 4
      out.data[idx] = out.data[idx + 1] = out.data[idx + 2] = bw
      out.data[idx + 3] = 255
    }
  }

  return out
}
