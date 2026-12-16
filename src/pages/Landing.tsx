import { Link } from 'react-router-dom'

/** "Landing Page — Lo-Fi (Dummy)" frame. Also rendered (blurred) behind every auth card. */
export default function Landing({ inert }: { inert?: boolean }) {
  return (
    <div className="min-h-screen bg-[#fafafa] font-inter" aria-hidden={inert || undefined} {...(inert ? { inert: true } : {})}>
      <nav className="relative flex h-[65px] items-center justify-between bg-[#f5f5f5] px-6">
        <div className="h-6 w-[110px] bg-[#bfbfbf]" />
        <div className="absolute left-[417px] hidden gap-8 bg-white text-sm leading-[17px] text-[#737373] md:flex max-[1100px]:left-1/2 max-[1100px]:-translate-x-1/2">
          <span>Nav 1</span>
          <span>Nav 2</span>
          <span>Nav 3</span>
          <span>Nav 4</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/signin" className="text-sm leading-[17px] text-[#000100] hover:underline">
            Sign In
          </Link>
          <Link to="/signin" className="rounded bg-[#1e1e1e] px-4 py-2 text-sm leading-[17px] text-white hover:bg-black">
            Join as a Creator
          </Link>
        </div>
      </nav>
      <section className="flex flex-col items-center gap-5 px-6 pt-24 pb-24">
        <p className="text-xs leading-[15px] tracking-[0.1em] text-[#8c8c8c]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="max-w-[760px] text-center text-5xl leading-[58px] font-bold text-[#333]">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="max-w-[560px] text-center text-lg leading-[22px] text-[#737373]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className="flex gap-3">
          <Link to="/signin" className="rounded bg-[#4d4d4d] px-6 py-3 text-sm leading-[17px] text-white">
            Get Started
          </Link>
          <button className="rounded px-6 py-3 text-sm leading-[17px] text-[#4d4d4d] shadow-[inset_0_0_0_1px_#b3b3b3]">Learn More</button>
        </div>
        <div className="grid h-[460px] w-full max-w-[1000px] place-items-center bg-[#d9d9d9] text-sm text-[#8c8c8c]">IMAGE PLACEHOLDER</div>
      </section>
    </div>
  )
}
