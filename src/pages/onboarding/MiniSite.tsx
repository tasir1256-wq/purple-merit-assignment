import type { CSSProperties, ReactNode } from 'react'
import {
  CaretDown,
  Image as ImageIcon,
  Lightning,
  Lock,
  PaperPlaneTilt,
  Play,
  PushPin,
  SealCheck,
  Sparkle,
  VideoCamera,
} from '@phosphor-icons/react'
import heroYoga from '../../assets/hero-yoga.jpg'
import mayaAvatar from '../../assets/maya-avatar.png'
import highlight from '../../assets/highlight.png'

/**
 * "1a — Creator Website Home (Desktop)" as shown inside the preview browser.
 * Built at its native 1440px width; the parent applies `zoom` to fit the 800px chrome
 * (Figma renders it at 0.5493×). All px values below are native = Figma ÷ 0.5493.
 */
export const FONT_STACK: Record<string, string> = {
  Geist: 'var(--font-geist)',
  Figtree: 'var(--font-figtree)',
  'DM Sans': 'var(--font-dmsans)',
  Urbanist: 'var(--font-urbanist)',
}

const ImagePlaceholder = ({ size = 22, dark }: { size?: number; dark?: boolean }) => (
  <div className={`grid size-full place-items-center ${dark ? 'bg-[#242429]' : 'bg-[#d0cecb]'}`}>
    <ImageIcon size={size} className="text-text" />
  </div>
)

const Time = ({ children }: { children: ReactNode }) => <span className="text-[13px] leading-4 text-placeholder">{children}</span>
const Caption = ({ children }: { children: ReactNode }) => <p className="text-base leading-5 font-medium text-text">{children}</p>
const Divider = () => <div className="my-[14px] h-[2px] bg-divider" />
const Badge = ({ bg, fg, children }: { bg: string; fg: string; children: ReactNode }) => (
  <span className="inline-flex items-center gap-1 rounded-[7px] px-[9px] py-1 text-[11px] leading-[14px] font-semibold" style={{ background: bg, color: fg }}>
    {children}
  </span>
)
const Duration = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span className={`absolute rounded-[7px] bg-black/55 px-[9px] py-1 text-xs leading-[15px] font-semibold text-white ${className}`}>{children}</span>
)

function Grid({ variant, locked }: { variant: 7 | 3 | 5; locked?: boolean }) {
  const lock = locked ? <div className="absolute inset-0 bg-black/42" /> : null
  return (
    <div className="grid h-[340px] grid-cols-[319px_1fr] gap-[2px] overflow-hidden rounded-2xl">
      <div className="relative">
        <ImagePlaceholder />
        {lock}
        {locked && (
          <span className="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-1.5 rounded-[10px] bg-white px-4 py-2.5 text-sm font-semibold text-text">
            <Lock size={14} /> Unlock · ₹99
          </span>
        )}
      </div>
      <div className={`grid gap-[2px] ${variant === 3 ? 'grid-rows-2' : 'grid-cols-2 grid-rows-2'}`}>
        {Array.from({ length: variant === 3 ? 2 : 4 }).map((_, i) => (
          <div key={i} className="relative">
            <ImagePlaceholder size={20} />
            {lock}
            {variant === 7 && i === 3 && (
              <div className="absolute inset-0 grid place-items-center bg-black/60 text-2xl font-semibold text-white">+3</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MiniSite({ color, font, name = 'Maya Chen', handle = 'mayachen' }: { color: string; font: string; name?: string; handle?: string }) {
  const style = { fontFamily: FONT_STACK[font] ?? FONT_STACK.Geist, '--site': color } as CSSProperties
  const brand = 'bg-[var(--site)] text-white'
  return (
    <div style={style} className="w-[1440px] bg-white text-text">
      {/* Header · Sticky */}
      <header className="sticky top-0 z-10 flex h-[73px] items-center justify-between bg-white px-10 shadow-[inset_0_-2px_0_var(--color-line)]">
        <nav className="flex gap-[31px] text-base font-semibold">
          <span className="relative text-text after:absolute after:inset-x-0 after:-bottom-[3px] after:h-[2px] after:bg-text">Home</span>
          <span className="text-muted">Exclusive</span>
        </nav>
        <div className="flex items-center gap-4">
          <span className="mr-5 text-base font-semibold">Log In</span>
          <span className={`flex h-[49px] items-center rounded-lg px-6 text-base font-semibold ${brand}`}>Join</span>
          <PaperPlaneTilt size={22} className="ml-1" />
        </div>
      </header>

      <div className="flex gap-6 px-20 pt-[30px] pb-14">
        {/* Column 1 · Profile */}
        <aside className="flex w-[384px] shrink-0 flex-col gap-[25px] pt-5">
          <div className="overflow-hidden rounded-[24px_24px_16px_16px] bg-chip pb-6">
            <div className="relative h-[400px] overflow-hidden rounded-[24px]">
              <img src={heroYoga} alt="" className="size-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 h-[194px] bg-gradient-to-b from-black/0 to-black/60" />
            </div>
            <div className="-mt-[52px] flex flex-col items-center gap-[15px] px-[22px]">
              <div className="flex flex-col items-center gap-1.5">
                <span className="relative size-[108px] rounded-full bg-white p-1.5 shadow-[inset_0_0_0_3px_var(--site)]">
                  <img src={mayaAvatar} alt="" className="size-full rounded-full object-cover" />
                </span>
                <span className="flex items-center gap-1.5 text-[22px] leading-7 font-semibold">
                  {name} <SealCheck size={18} />
                </span>
              </div>
              <p className="text-center text-sm leading-[18px] text-muted">
                Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a
                time <span className="text-[13px] font-semibold text-[var(--site)]">see more</span>
              </p>
              <div className="flex w-full gap-2.5">
                <span className={`flex h-[49px] flex-1 items-center justify-center rounded-lg text-base font-semibold ${brand}`}>Send Enquiry</span>
                <span className="flex h-[47px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white text-base font-semibold shadow-[inset_0_0_0_1px_var(--color-line)]">
                  Connect <CaretDown size={14} />
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-[18px] rounded-2xl bg-chip p-3">
            <span className="text-lg leading-6 font-semibold">Highlights</span>
            <div className="flex gap-2 overflow-hidden">
              {['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips'].map((h) => (
                <div key={h} className="flex w-[60px] shrink-0 flex-col items-center gap-1.5">
                  <img src={highlight} alt="" className="size-[60px] rounded-xl" />
                  <span className="text-[10px] leading-3 font-medium text-muted">{h}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Column 2 · Posts Feed */}
        <main className="flex w-[550px] shrink-0 flex-col gap-[14px] pt-5">
          <div className="flex gap-2.5">
            <span className="rounded-[18px] bg-text px-4 py-[9px] text-sm leading-[18px] font-semibold text-white">All</span>
            {['Members Only', 'Public'].map((c) => (
              <span key={c} className="rounded-[18px] bg-white px-4 py-[9px] text-sm leading-[18px] font-semibold text-muted shadow-[inset_0_0_0_1px_var(--color-line)]">
                {c}
              </span>
            ))}
          </div>
          <span className="text-[15px] leading-5 font-semibold">Recent</span>

          <article className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[13px] font-semibold text-placeholder">
                <PushPin size={13} className="text-text" /> Pinned
              </span>
              <Time>1h ago</Time>
            </div>
            <Grid variant={7} />
            <Caption>Sunday market haul + what’s in my studio bag this week</Caption>
          </article>
          <Divider />
          <article className="flex flex-col gap-2.5">
            <Time>2h ago</Time>
            <Caption>
              Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a
              practice not a reward, and the...
            </Caption>
            <span className="text-[13px] font-semibold text-ink">see more</span>
          </article>
          <Divider />
          <article className="flex flex-col gap-3">
            <Time>5h ago</Time>
            <Grid variant={3} />
            <Caption>Studio shoot</Caption>
          </article>
          <Divider />
          <article className="flex flex-col gap-3">
            <Time>18h ago</Time>
            <div className="relative mx-auto h-[441px] w-[248px] overflow-hidden rounded-2xl bg-[#242429]">
              <VideoCamera size={26} className="absolute top-1/2 left-1/2 -translate-1/2 text-[#666673]" />
              <span className="absolute top-1/2 left-1/2 grid size-[53px] -translate-1/2 place-items-center rounded-full bg-white/92">
                <Play size={18} weight="fill" className="text-text" />
              </span>
              <Duration className="right-[11px] bottom-[11px]">0:48</Duration>
            </div>
            <Caption>Quick tip: reset your breath before a hard set</Caption>
          </article>
          <Divider />
          <article className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <Time>20h ago</Time>
              <Badge bg="#e6ecff" fg="#3753ca">
                New Post
              </Badge>
            </div>
            <Caption>“Zone 2 cardio this week — who’s in?”</Caption>
          </article>
          <Divider />
          <article className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Time>2 days ago</Time>
              <Badge bg="#fce9e9" fg="#9c2227">
                <Lock size={11} /> PPV
              </Badge>
            </div>
            <div className="relative grid h-[310px] place-items-center overflow-hidden rounded-2xl bg-[#242429]">
              <div className="absolute inset-0 bg-black/42" />
              <div className="relative flex flex-col items-center gap-3">
                <Lock size={24} className="text-white" />
                <span className="rounded-[10px] bg-white px-4 py-2.5 text-sm font-semibold">Unlock · ₹99</span>
              </div>
              <Duration className="top-4 left-4">16:9</Duration>
              <Duration className="right-4 bottom-4">0:32</Duration>
            </div>
            <Caption>Full studio walkthrough + gear list (members bonus cut)</Caption>
          </article>
          <Divider />
          <article className="flex flex-col gap-3">
            <Time>2d ago</Time>
            {[
              ['HIIT', 62],
              ['Yoga Flow', 38],
            ].map(([l, p]) => (
              <div key={l} className="relative h-10 overflow-hidden rounded-[10px] bg-divider">
                <div className="absolute inset-y-0 left-0 rounded-[10px] bg-[var(--site)] opacity-[0.14]" style={{ width: `${p}%` }} />
                <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium">{l}</span>
                <span className="absolute top-1/2 right-3 -translate-y-1/2 text-[13px] font-semibold text-muted">{p}%</span>
              </div>
            ))}
            <Caption>Which workout style should I cover next week?</Caption>
          </article>
          <Divider />
          <article className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Time>4 days ago</Time>
              <Badge bg="#fcf2e0" fg="#8a5b0a">
                Members
              </Badge>
            </div>
            <Grid variant={5} locked />
            <Caption>Behind the scenes prepping for next month’s workshop</Caption>
          </article>
          <Divider />
          <article className="flex flex-col gap-3">
            <Time>4d ago</Time>
            <div className="flex h-[60px] items-center gap-4 rounded-[14px] bg-divider px-3">
              <span className="grid size-[38px] place-items-center rounded-full bg-text">
                <Play size={14} weight="fill" className="text-white" />
              </span>
              <div className="flex flex-1 items-center gap-[4px]">
                {[6, 20, 27, 25, 13, 14, 25, 27, 20, 6, 20, 27, 25, 13, 14, 25, 27, 20, 7, 20, 27, 25, 13, 14, 25, 27, 20, 7, 22, 27, 24, 13, 14, 25].map((h, i) => (
                  <span key={i} className="w-[4px] rounded-sm bg-placeholder" style={{ height: h }} />
                ))}
              </div>
              <span className="text-[13px] font-semibold text-muted">1:12</span>
            </div>
            <Caption>Voice note: staying consistent when motivation dips</Caption>
          </article>
          <Divider />
          <article className="flex flex-col gap-3">
            <Time>6d ago</Time>
            <div className="h-[280px] overflow-hidden rounded-2xl">
              <ImagePlaceholder />
            </div>
            <Caption>Morning routine flatlay</Caption>
          </article>
        </main>

        {/* Column 3 · Announcements + Subscriptions */}
        <aside className="flex w-[300px] shrink-0 flex-col gap-[26px] pt-5">
          <div className="flex flex-col items-center gap-2">
            <div
              className="relative flex h-[280px] w-full flex-col justify-between overflow-hidden rounded-[24px] p-5 text-white"
              style={{ background: 'linear-gradient(180deg, var(--site) 0%, #1f192f 100%)' }}
            >
              <div className="absolute -top-16 -right-20 size-[220px] rounded-full bg-white/8" />
              <span className="relative flex w-fit items-center gap-1.5 rounded-lg bg-white/16 px-2.5 py-[5px] text-[11px] font-semibold">
                <span className="size-[6px] rounded-full bg-[#ff6666]" /> UPCOMING EVENT
              </span>
              <div className="relative flex flex-col gap-2.5">
                <span className="text-xl leading-[26px] font-semibold">
                  Live Q&amp;A: Building a<br />
                  Slow Morning Routine
                </span>
                <span className="text-[13px] text-white/75">Sun, Aug 24 · 7:00 PM</span>
                <span className="w-fit rounded-[10px] bg-white px-4 py-2 text-[13px] font-semibold text-text">Set Reminder</span>
              </div>
            </div>
            <div className="flex gap-1">
              <span className="h-[5px] w-4 rounded-full bg-text" />
              <span className="size-[5px] rounded-full bg-line" />
              <span className="size-[5px] rounded-full bg-line" />
            </div>
          </div>
          <div className="flex flex-col gap-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">Subscriptions</span>
              <span className="text-[13px] font-semibold text-ink">View all ›</span>
            </div>
            {[
              ['Community', '₹199', 'Community posts & Lives'],
              ['Inner Circle', '₹599', 'Everything + 1:1 access'],
            ].map(([t, p, d]) => (
              <div key={t} className="flex flex-col gap-2.5 rounded-2xl bg-chip p-5 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <span className="text-base leading-5 font-semibold">{t}</span>
                <span className="flex items-baseline gap-0.5">
                  <span className="text-[22px] leading-7 font-semibold">{p}</span>
                  <span className="text-[13px] text-placeholder">/mo</span>
                </span>
                <span className="text-[13px] text-muted">{d}</span>
                <span className={`mt-1 flex h-[49px] items-center justify-center rounded-lg text-base font-semibold ${brand}`}>Subscribe</span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <footer className="flex flex-col gap-[22px] px-20 pt-8 pb-10 shadow-[inset_0_2px_0_var(--color-line)]">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-semibold text-muted">
            <Lightning size={16} className="text-text" /> Powered by Creator-O
          </span>
          <span className="flex items-center gap-3 text-sm font-semibold">
            <Sparkle size={18} /> 2.4K Subscribers
          </span>
        </div>
        <div className="h-[2px] bg-divider" />
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-placeholder">© 2026 {name} · creators.app/{handle}</span>
          <span className="rounded-[10px] bg-chip px-5 py-[11px] text-sm font-semibold shadow-[inset_0_0_0_1px_var(--color-line)]">Create your own website</span>
        </div>
      </footer>
    </div>
  )
}
