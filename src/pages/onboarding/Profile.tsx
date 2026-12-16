import { useRef, useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Warning } from '@phosphor-icons/react'
import AuthLayout from '../auth/AuthLayout'
import CropModal from './CropModal'
import { PrimaryButton, TextField, cx } from '../../components/ui'
import { useStore } from '../../lib/store'
import userIcon from '../../assets/user-01.svg'

const MAX_BYTES = 5 * 1024 * 1024
const sanitize = (v: string) => v.toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 30)

/** 3f — Profile Completion: PRO-001 / filled / PRO-002 + upload errors + username taken */
export default function Profile() {
  const { state, saveProfile, isUsernameTaken } = useStore()
  const navigate = useNavigate()
  const existing = state.session?.profile

  const [first, setFirst] = useState(existing?.firstName ?? '')
  const [last, setLast] = useState(existing?.lastName ?? '')
  const [username, setUsername] = useState(existing?.username ?? '')
  const [photo, setPhoto] = useState<string | null>(existing?.photo ?? null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [taken, setTaken] = useState(false)
  const [crop, setCrop] = useState<{ src: string | null; failed: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!state.session) return <Navigate to="/signin" replace />

  const fieldsFilled = first.trim() && last.trim() && username.trim()
  const pick = () => fileRef.current?.click()

  const onFile = (file: File | undefined) => {
    if (!file) return
    setPhotoError(null)
    if (!/^image\/(png|jpe?g)$/.test(file.type)) {
      setPhotoError("That file type isn't supported. Please use a PNG or JPG.")
      return
    }
    if (file.size > MAX_BYTES) {
      setPhotoError('This file is too large. Please use a PNG or JPG under 5MB.')
      return
    }
    const reader = new FileReader()
    reader.onerror = () => setCrop({ src: null, failed: true })
    reader.onload = () => {
      const src = String(reader.result)
      // confirm the browser can actually decode it
      const probe = new Image()
      probe.onload = () => setCrop({ src, failed: false })
      probe.onerror = () => setCrop({ src: null, failed: true })
      probe.src = src
    }
    reader.readAsDataURL(file)
  }

  const suggestions = (() => {
    const f = sanitize(first) || 'creator'
    const l = sanitize(last)
    return [l ? `${f}.${l}` : `${f}.official`, l ? `${f}_${l[0]}` : `${f}_1`, `its${f}`].filter((s) => !isUsernameTaken(s))
  })()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!fieldsFilled) return
    if (!photo) return setPhotoError('A profile photo is required')
    if (isUsernameTaken(username)) return setTaken(true)
    setBusy(true)
    setTimeout(() => {
      saveProfile({ firstName: first.trim(), lastName: last.trim(), username, photo })
      navigate('/onboarding/website')
    }, 400)
  }

  const tone = photo && !taken ? 'brand' : photoError === 'A profile photo is required' ? 'muted' : 'dark'

  return (
    <AuthLayout>
      <form
        onSubmit={submit}
        noValidate
        className="anim-pop flex w-full max-w-[440px] flex-col items-center gap-6 rounded-2xl bg-white px-10 pt-12 pb-12 font-inter shadow-[0_4px_16px_rgba(0,0,0,0.06),inset_0_0_0_1px_var(--color-line)] max-sm:px-5"
      >
        <h1 className="text-center text-[28px] leading-[34px] font-bold text-text">Complete your profile</h1>
        <p className="text-center text-sm leading-[17px] text-muted">This is how fans will see you.</p>

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg"
          className="hidden"
          onChange={(e) => {
            onFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />

        {photo ? (
          <div className="flex flex-col items-center gap-1.5">
            <button type="button" onClick={pick} className="size-[90px] p-[2.5px]" aria-label="Replace photo">
              <img src={photo} alt="Your profile photo" className="size-[85px] rounded-full object-cover" />
            </button>
            <button type="button" onClick={pick} className="text-[13px] leading-4 font-medium text-muted underline underline-offset-2 hover:text-ink">
              Replace Photo
            </button>
          </div>
        ) : (
          <button type="button" onClick={pick} aria-label="Upload a profile photo" className="relative size-[90px] rounded-full">
            <span
              className={cx(
                'grid size-full place-items-center rounded-full bg-[#d9d9d9] transition-colors hover:bg-[#d0d0d0]',
                photoError && 'shadow-[inset_0_0_0_2px_var(--color-danger-2)]',
              )}
            >
              <img src={userIcon} alt="" className="size-[45px]" />
            </span>
            <span className="absolute right-0 bottom-0 grid size-[22px] place-items-center rounded-full bg-text text-sm leading-none font-bold text-white">+</span>
          </button>
        )}

        {photoError && (
          <div role="alert" className="-my-2 flex items-center gap-1.5 text-xs leading-[15px]">
            <Warning size={16} className={photoError.startsWith('A profile') ? 'text-danger-2' : 'text-text'} />
            <span className="text-danger-text">{photoError}</span>
          </div>
        )}

        <div className="flex w-full gap-3">
          {(
            [
              ['First Name', first, setFirst, 'First name', 'given-name'],
              ['Last Name', last, setLast, 'Last name', 'family-name'],
            ] as const
          ).map(([label, val, set, ph, ac]) => (
            <label key={label} className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-[13px] leading-4 font-medium text-muted">{label}</span>
              <TextField font="inter" value={val} placeholder={ph} autoComplete={ac} onChange={(e) => set(e.target.value)} />
            </label>
          ))}
        </div>

        <div className="flex w-full flex-col gap-1.5">
          <label htmlFor="username" className="text-[13px] leading-4 font-medium text-muted">
            Username
          </label>
          <TextField
            id="username"
            font="inter"
            value={username}
            placeholder="Choose a username"
            autoComplete="username"
            error={taken}
            onChange={(e) => {
              setUsername(sanitize(e.target.value))
              setTaken(false)
            }}
          />
          {taken && (
            <>
              <div role="alert" className="flex items-center gap-1.5 text-xs leading-[15px]">
                <Warning size={14} className="text-text" />
                <span className="text-danger">This username is already taken.</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs leading-[15px]">
                <span className="text-[#73737a]">Try:</span>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setUsername(s)
                      setTaken(false)
                    }}
                    className="rounded-full bg-[#f2f2f5] px-2.5 py-1 text-[#17171c] hover:bg-[#e8e8ee]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <p className="text-xs leading-[15px] text-placeholder">creators.app/{username || 'username'}</p>

        <PrimaryButton type="submit" tone={tone} disabled={!fieldsFilled} loading={busy} className="font-inter font-medium">
          Continue
        </PrimaryButton>
      </form>

      {crop && (
        <CropModal
          src={crop.src}
          failed={crop.failed}
          onCancel={() => setCrop(null)}
          onRetry={() => {
            setCrop(null)
            pick()
          }}
          onSave={(url) => {
            setPhoto(url)
            setPhotoError(null)
            setCrop(null)
          }}
        />
      )}
    </AuthLayout>
  )
}
