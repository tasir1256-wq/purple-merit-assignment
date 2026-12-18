import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Image as ImageIcon, Warning } from '@phosphor-icons/react'
import { PrimaryButton } from '../../components/Button/Button'

const BOX = 376 // crop preview size
const RING = 280 // crop circle diameter
const OUT = 400 // exported avatar size (px)

type Props = {
  src: string | null
  failed: boolean
  onCancel: () => void
  onRetry: () => void
  onSave: (dataUrl: string) => void
}

/** 3f — Crop Photo (After Upload) and Crop Photo (Upload Failed) */
export default function CropModal({ src, failed, onCancel, onRetry, onSave }: Props) {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const dragStart = useRef<{ pointerX: number; pointerY: number; x: number; y: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (!src) return
    const image = new Image()
    image.onload = () => {
      setImg(image)
      setZoom(1)
      setPos({ x: 0, y: 0 })
    }
    image.src = src
  }, [src])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  // image scaled to cover the preview box, then zoomed
  const coverScale = img ? Math.max(BOX / img.width, BOX / img.height) : 1
  const width = img ? img.width * coverScale * zoom : BOX
  const height = img ? img.height * coverScale * zoom : BOX

  // keep the crop circle fully covered by the image
  const clamp = (p: { x: number; y: number }, w = width, h = height) => {
    const maxX = Math.max(0, (w - RING) / 2)
    const maxY = Math.max(0, (h - RING) / 2)
    return { x: Math.min(maxX, Math.max(-maxX, p.x)), y: Math.min(maxY, Math.max(-maxY, p.y)) }
  }

  const startDrag = (e: PointerEvent) => {
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    dragStart.current = { pointerX: e.clientX, pointerY: e.clientY, x: pos.x, y: pos.y }
    setDragging(true)
  }
  const moveDrag = (e: PointerEvent) => {
    const start = dragStart.current
    if (!start) return
    setPos(clamp({ x: start.x + e.clientX - start.pointerX, y: start.y + e.clientY - start.pointerY }))
  }
  const endDrag = () => {
    dragStart.current = null
    setDragging(false)
  }

  const changeZoom = (next: number) => {
    setZoom(next)
    if (img) setPos((p) => clamp(p, img.width * coverScale * next, img.height * coverScale * next))
  }

  const save = () => {
    if (!img) return
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = OUT
    const scale = coverScale * zoom // preview px per source px
    // crop circle's top-left in image space
    const sx = (width / 2 - pos.x - RING / 2) / scale
    const sy = (height / 2 - pos.y - RING / 2) / scale
    canvas.getContext('2d')!.drawImage(img, sx, sy, RING / scale, RING / scale, 0, 0, OUT, OUT)
    onSave(canvas.toDataURL('image/jpeg', 0.9))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="crop-title">
      <div className="anim-fade absolute inset-0 bg-ink/45" onClick={onCancel} />
      <div className="anim-pop relative flex w-full max-w-[440px] flex-col items-center gap-5 rounded-[20px] bg-white p-8 font-inter shadow-[0_12px_40px_rgba(0,0,0,0.25)] max-sm:p-5">
        <h2 id="crop-title" className="text-[22px] leading-[27px] font-bold text-text">
          {failed ? 'Upload failed' : 'Crop your photo'}
        </h2>
        <p className="text-center text-[13px] leading-4 text-muted">
          {failed ? 'Check your connection and try again.' : 'For best results, use a PNG or JPG image at least 300 × 300px.'}
        </p>

        {failed ? (
          <div className="flex aspect-square w-full max-w-[376px] flex-col items-center justify-center gap-3.5 rounded-xl bg-chip">
            <span className="grid size-14 place-items-center rounded-full bg-white">
              <Warning size={28} className="text-text" />
            </span>
            <span className="text-sm leading-[17px] font-medium text-text">Upload failed</span>
          </div>
        ) : (
          <>
            <div
              className="relative size-[376px] max-w-full touch-none overflow-hidden rounded-xl bg-chip select-none"
              style={{ cursor: dragging ? 'grabbing' : 'grab' }}
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              {src && (
                <img
                  src={src}
                  alt="Photo to crop"
                  draggable={false}
                  className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
                  style={{ width, height, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }}
                />
              )}
              <div
                className="pointer-events-none absolute top-1/2 left-1/2 size-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ boxShadow: '0 0 0 2000px rgba(0,0,0,0.3), inset 0 0 0 2px #fff' }}
              />
            </div>
            <div className="flex w-full items-center gap-3.5">
              <ImageIcon size={16} className="shrink-0 text-text" />
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                aria-label="Zoom"
                onChange={(e) => changeZoom(Number(e.target.value))}
                className="h-[18px] flex-1 cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:size-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[1.5px] [&::-moz-range-thumb]:border-black/20 [&::-moz-range-thumb]:bg-white [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-line [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-line [&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[1.5px] [&::-webkit-slider-thumb]:border-black/20 [&::-webkit-slider-thumb]:bg-[#d9d9d9] [&::-webkit-slider-thumb]:shadow-[0_1px_3px_rgba(0,0,0,0.15)]"
              />
              <ImageIcon size={20} className="shrink-0 text-text" />
            </div>
          </>
        )}

        <div className="flex w-full items-center gap-3">
          <button type="button" onClick={onCancel} className="h-[45px] flex-1 text-sm leading-[17px] font-medium text-muted hover:text-ink">
            Cancel
          </button>
          <PrimaryButton type="button" className="!w-[206px] flex-none font-inter font-medium max-sm:!w-[160px]" onClick={failed ? onRetry : save} disabled={!failed && !img}>
            {failed ? 'Try Again' : 'Save Photo'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}
