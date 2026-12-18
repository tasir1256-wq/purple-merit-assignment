import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CreditCard, Image as ImageIcon, LinkSimple } from '@phosphor-icons/react'
import MiniSite, { FONT_STACK } from './MiniSite'
import { cx } from '../../utils/cx'
import { useStore } from '../../context/StoreContext'

const COLORS = [
  { name: 'Purple', value: '#592eff' },
  { name: 'Charcoal', value: '#000100' },
  { name: 'Orange', value: '#ff4d00' },
  { name: 'Red', value: '#e9281f' },
]
const FONTS = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']
const PREVIEW_ZOOM = 0.5493 // Figma renders the 1440px site at this scale inside the 800px chrome

/** 3g — Your Website (Preview + Customize) */
export default function Website() {
  const { state, saveTheme } = useStore()
  const navigate = useNavigate()
  const [color, setColor] = useState(state.session?.theme.color ?? COLORS[0].value)
  const [font, setFont] = useState(state.session?.theme.font ?? 'Geist')
  if (!state.session) return <Navigate to="/signin" replace />
  const username = state.session.profile?.username || 'aanya'

  const finish = () => {
    saveTheme({ color, font })
    navigate('/dashboard/bookings')
  }

  return (
    <div className="min-h-screen bg-white px-12 pt-10 pb-16 font-inter max-lg:px-5">
      <div className="mx-auto max-w-[1344px]">
        <h1 className="text-center text-[30px] leading-9 font-bold text-text">Here's your website</h1>
        <p className="mt-1 text-center text-[15px] leading-[18px] text-muted">Preview and customize the look — you can always change this later.</p>

        <div className="mt-[42px] flex gap-[23px] max-lg:flex-col">
          {/* Browser chrome preview */}
          <div className="w-[800px] max-w-full shrink-0 overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08),inset_0_0_0_1px_var(--color-line)]">
            <div className="flex h-11 items-center gap-2 bg-chip pl-4">
              <span className="size-2 rounded-full bg-[#d1d1d1]" />
              <span className="size-2 rounded-full bg-[#d1d1d1]" />
              <span className="size-2 rounded-full bg-[#d1d1d1]" />
              <span className="ml-2 rounded-full bg-white px-3 py-[5px] text-xs leading-[15px] text-placeholder">creators.app/{username}</span>
            </div>
            <div className="h-[719px] overflow-x-hidden overflow-y-auto [&::-webkit-scrollbar]:w-[9px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[1px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-[#d9d9d9] [&::-webkit-scrollbar-thumb]:bg-[#8a8a94] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-[#d9d9d9]">
              <div style={{ zoom: PREVIEW_ZOOM }}>
                <MiniSite color={color} font={font} />
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-[13px] pt-1">
            {/* Customize Panel */}
            <section className="flex min-h-[574px] flex-col gap-6 rounded-2xl bg-white p-7 shadow-[0_4px_16px_rgba(0,0,0,0.06),inset_0_0_0_1px_var(--color-line)]">
              <h2 className="text-xl leading-6 font-bold text-text">Make it yours</h2>
              <p className="text-[13px] leading-4 text-muted">Pick a look for your site. You can change this anytime.</p>
              <span className="text-[13px] leading-4 font-medium text-muted">Color</span>
              <div className="flex gap-4" role="radiogroup" aria-label="Site color">
                {COLORS.map((option) => (
                  <button
                    key={option.name}
                    role="radio"
                    aria-checked={color === option.value}
                    onClick={() => setColor(option.value)}
                    className="flex w-12 flex-col items-center gap-1.5"
                  >
                    <span
                      className={cx(
                        'grid size-12 place-items-center rounded-full transition-shadow',
                        color === option.value ? 'shadow-[inset_0_0_0_2px_#17171c]' : 'hover:shadow-[inset_0_0_0_2px_var(--color-line)]',
                      )}
                    >
                      <span className="size-9 rounded-full" style={{ background: option.value }} />
                    </span>
                    <span className="text-[11px] leading-[13px] text-placeholder">{option.name}</span>
                  </button>
                ))}
              </div>
              <span className="text-[13px] leading-4 font-medium text-muted">Font</span>
              <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Site font">
                {FONTS.map((option) => (
                  <button
                    key={option}
                    role="radio"
                    aria-checked={font === option}
                    onClick={() => setFont(option)}
                    className={cx(
                      'flex h-[45px] items-center gap-3 rounded-[10px] bg-chip px-3.5 text-left transition-shadow',
                      font === option ? 'shadow-[inset_0_0_0_1.5px_#17171c]' : 'shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_#c9c6cf]',
                    )}
                  >
                    <span className="w-[22px] text-lg leading-[22px] text-text" style={{ fontFamily: FONT_STACK[option] }}>
                      Aa
                    </span>
                    <span className="text-[13px] leading-4 text-text">{option}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-6 rounded-2xl bg-white p-7 shadow-[0_4px_16px_rgba(0,0,0,0.06),inset_0_0_0_1px_var(--color-line)]">
              {(
                [
                  [ImageIcon, 'Post exclusive content for your subscribers'],
                  [CreditCard, 'Sell memberships & one-off unlocks'],
                  [LinkSimple, 'Replace every other bio link with this one'],
                ] as const
              ).map(([Icon, text]) => (
                <div key={text} className="flex items-center gap-3 text-base leading-[19px] text-muted">
                  <Icon size={19} className="shrink-0 text-text" />
                  {text}
                </div>
              ))}
            </section>
          </div>
        </div>

        <div className="mt-[42px] flex flex-wrap gap-[17px]">
          <button onClick={finish} className="h-16 rounded-lg bg-brand px-[21px] text-base leading-[19px] font-medium text-white transition-colors hover:bg-[#4a22e8]">
            Complete Building the Website
          </button>
          <button
            onClick={() => navigate('/dashboard/bookings')}
            className="h-16 rounded-lg bg-off px-[39px] text-base leading-[19px] text-text shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-[#f2f2ef]"
          >
            Skip to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
