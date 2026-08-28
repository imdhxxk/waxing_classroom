import { useEffect, useRef } from 'react'

function hashString(value) {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function rng(seed) {
  let t = seed + 0x6d2b79f5
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export default function HairText({ text, width = 132, height = 108 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !text) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * dpr
    canvas.height = height * dpr
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const off = document.createElement('canvas')
    off.width = width * dpr
    off.height = height * dpr
    const octx = off.getContext('2d')
    octx.setTransform(dpr, 0, 0, dpr, 0, 0)
    octx.fillStyle = '#000'
    octx.textAlign = 'center'
    octx.textBaseline = 'middle'
    const value = String(text)
    const size = value.length <= 1 ? 72 : value.length <= 2 ? 58 : value.length <= 4 ? 32 : 20
    octx.font = `800 ${size}px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif`
    octx.fillText(value, width / 2, height / 2 + 2)

    const image = octx.getImageData(0, 0, off.width, off.height)
    const random = rng(hashString(value))
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    for (let y = 0; y < off.height; y += 2) {
      for (let x = 0; x < off.width; x += 2) {
        const alpha = image.data[(y * off.width + x) * 4 + 3]
        if (alpha < 90) continue
        const hairs = 1 + Math.floor(random() * 2)
        for (let i = 0; i < hairs; i += 1) {
          const px = x / dpr
          const py = y / dpr
          const angle = random() * Math.PI * 2
          const len = 2.2 + random() * 5.4
          ctx.beginPath()
          ctx.strokeStyle = random() > 0.2 ? '#1c110c' : '#3b2418'
          ctx.lineWidth = 0.55 + random() * 0.95
          ctx.moveTo(px + (random() - 0.5), py + (random() - 0.5))
          ctx.quadraticCurveTo(
            px + Math.cos(angle + 0.6) * len * 0.55 + (random() - 0.5) * 1.6,
            py + Math.sin(angle + 0.6) * len * 0.55 + (random() - 0.5) * 1.6,
            px + Math.cos(angle) * len,
            py + Math.sin(angle) * len,
          )
          ctx.stroke()
        }
      }
    }
  }, [text, width, height])

  if (!text) return null
  return <canvas ref={canvasRef} className="hair-canvas" width={width} height={height} />
}
