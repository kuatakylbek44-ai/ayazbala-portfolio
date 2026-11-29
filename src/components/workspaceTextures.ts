import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

function textureFromPixels(width: number, height: number, sample: (x: number, y: number) => [number, number, number], color = true) {
  const canvas = document.createElement('canvas')
  canvas.width = width; canvas.height = height
  const context = canvas.getContext('2d')!
  const image = context.createImageData(width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4
      const pixel = sample(x, y)
      image.data[offset] = pixel[0]
      image.data[offset + 1] = pixel[1]
      image.data[offset + 2] = pixel[2]
      image.data[offset + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
  const texture = new CanvasTexture(canvas)
  if (color) texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 4
  return texture
}

function hash(x: number, y: number) {
  let value = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  value = Math.imul(value ^ (value >>> 13), 1274126177)
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295
}

function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y)
  const sx = x - ix, sy = y - iy
  const tx = sx * sx * (3 - 2 * sx), ty = sy * sy * (3 - 2 * sy)
  const top = hash(ix, iy) * (1 - tx) + hash(ix + 1, iy) * tx
  const bottom = hash(ix, iy + 1) * (1 - tx) + hash(ix + 1, iy + 1) * tx
  return top * (1 - ty) + bottom * ty
}

// Anisotropic, domain-warped noise produces broken fibres instead of repeating stripes.
function walnut(x: number, y: number) {
  const warp = noise(x * .003, y * .014) * 18 + noise(x * .009 + 42, y * .025) * 5
  const fibre = noise(x * .012, (y + warp) * .31)
  const broad = noise(x * .0025, y * .026)
  const pores = Math.max(0, noise(x * .12, (y + warp) * 1.8) - .72) * 21
  return (fibre - .5) * 12 + (broad - .5) * 17 - pores + (hash(x, y) - .5) * 2
}

export function createSurfaceTextures() {
  const wood = textureFromPixels(1024, 512, (x, y) => {
    const grain = walnut(x, y)
    return [103 + grain, 73 + grain * .79, 52 + grain * .57]
  })
  const woodRoughness = textureFromPixels(512, 256, (x, y) => {
    const value = 167 + walnut(x * 2, y * 2) * 1.2
    return [value, value, value]
  }, false)
  const fabric = textureFromPixels(256, 256, (x, y) => {
    const weave = (x % 3 === 0 ? 4 : 0) + (y % 3 === 0 ? -3 : 0) + hash(x, y) * 8
    return [91 + weave, 95 + weave, 89 + weave]
  })
  fabric.repeat.set(3, 3)
  const grille = textureFromPixels(256, 256, (x, y) => {
    const px = (x + (Math.floor(y / 8) % 2) * 4) % 8 - 4
    const py = y % 8 - 4
    const hole = px * px + py * py < 5
    const light = hole ? 15 : 67 + (py < 0 ? 7 : -5)
    return [light, light + 2, light + 5]
  })
  grille.repeat.set(2, 2)
  return { wood, woodRoughness, fabric, grille }
}
