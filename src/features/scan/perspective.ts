import type { Point, Quad } from './types'

function getBoundingSize(quad: Quad): { width: number; height: number } {
  const widthTop = distance(quad.tl, quad.tr)
  const widthBottom = distance(quad.bl, quad.br)
  const heightLeft = distance(quad.tl, quad.bl)
  const heightRight = distance(quad.tr, quad.br)
  return {
    width: Math.max(1, Math.round(Math.max(widthTop, widthBottom))),
    height: Math.max(1, Math.round(Math.max(heightLeft, heightRight))),
  }
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** Inverse bilinear mapping for quad → rectangle warp */
function inverseBilinear(u: number, v: number, quad: Quad): Point {
  const { tl, tr, br, bl } = quad
  return {
    x:
      (1 - u) * (1 - v) * tl.x +
      u * (1 - v) * tr.x +
      u * v * br.x +
      (1 - u) * v * bl.x,
    y:
      (1 - u) * (1 - v) * tl.y +
      u * (1 - v) * tr.y +
      u * v * br.y +
      (1 - u) * v * bl.y,
  }
}

function sampleBilinear(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
): [number, number, number, number] {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(width - 1, x0 + 1)
  const y1 = Math.min(height - 1, y0 + 1)
  const dx = x - x0
  const dy = y - y0

  const idx = (px: number, py: number) => (py * width + px) * 4
  const c00 = idx(Math.max(0, Math.min(width - 1, x0)), Math.max(0, Math.min(height - 1, y0)))
  const c10 = idx(x1, Math.max(0, Math.min(height - 1, y0)))
  const c01 = idx(Math.max(0, Math.min(width - 1, x0)), y1)
  const c11 = idx(x1, y1)

  const out: [number, number, number, number] = [0, 0, 0, 255]
  for (let i = 0; i < 3; i += 1) {
    const top = data[c00 + i] * (1 - dx) + data[c10 + i] * dx
    const bottom = data[c01 + i] * (1 - dx) + data[c11 + i] * dx
    out[i] = top * (1 - dy) + bottom * dy
  }
  return out
}

export function warpPerspective(
  source: ImageData,
  quad: Quad,
  maxSide = 2000,
): ImageData {
  let { width, height } = getBoundingSize(quad)
  const scale = Math.min(1, maxSide / Math.max(width, height))
  width = Math.max(1, Math.round(width * scale))
  height = Math.max(1, Math.round(height * scale))

  const out = new ImageData(width, height)

  for (let y = 0; y < height; y += 1) {
    const v = height === 1 ? 0 : y / (height - 1)
    for (let x = 0; x < width; x += 1) {
      const u = width === 1 ? 0 : x / (width - 1)
      const src = inverseBilinear(u, v, quad)
      const color = sampleBilinear(source.data, source.width, source.height, src.x, src.y)
      const i = (y * width + x) * 4
      out.data[i] = color[0]
      out.data[i + 1] = color[1]
      out.data[i + 2] = color[2]
      out.data[i + 3] = 255
    }
  }

  return out
}

export function rotateImageData(
  source: ImageData,
  rotation: 0 | 90 | 180 | 270,
): ImageData {
  if (rotation === 0) return source

  const { width, height, data } = source
  const rotated =
    rotation === 180
      ? new ImageData(width, height)
      : new ImageData(height, width)

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const src = (y * width + x) * 4
      let dx = x
      let dy = y
      if (rotation === 90) {
        dx = height - 1 - y
        dy = x
      } else if (rotation === 180) {
        dx = width - 1 - x
        dy = height - 1 - y
      } else if (rotation === 270) {
        dx = y
        dy = width - 1 - x
      }
      const dst = (dy * rotated.width + dx) * 4
      rotated.data[dst] = data[src]
      rotated.data[dst + 1] = data[src + 1]
      rotated.data[dst + 2] = data[src + 2]
      rotated.data[dst + 3] = data[src + 3]
    }
  }

  return rotated
}

export function imageDataToCanvas(imageData: ImageData): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = imageData.width
  canvas.height = imageData.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponible')
  ctx.putImageData(imageData, 0, 0)
  return canvas
}
