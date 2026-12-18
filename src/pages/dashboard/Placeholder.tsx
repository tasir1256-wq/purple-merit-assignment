import { useLocation } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'

const Bar = ({ w, h = 10, c = '#d8d5cf' }: { w: number; h?: number; c?: string }) => (
  <span className="block rounded-[5px]" style={{ width: w, height: h, background: c }} />
)

/** "Main (placeholder dashboard)" from C51 — used for Home and sections outside this assignment */
export default function Placeholder({ greeting }: { greeting?: boolean }) {
  const { state } = useStore()
  const { pathname } = useLocation()
  const first = state.session?.profile?.firstName || 'Aanya'
  const hour = new Date().getHours()
  const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
  const section = pathname.split('/').pop()!.replace(/-/g, ' ')
  return (
    <div className="px-10 pt-8 pb-12 max-lg:px-5">
      <h1 className="text-2xl leading-[31px] font-semibold text-ink">{greeting ? `Good ${timeOfDay}, ${first}` : section.replace(/^\w/, (c) => c.toUpperCase())}</h1>
      <p className="mt-6 text-sm leading-[18px] text-muted">{greeting ? 'Here’s what’s happening with your page today.' : 'This section isn’t part of the assignment — here’s a placeholder.'}</p>
      <div className="mt-6 grid grid-cols-4 gap-4 max-md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex h-[110px] flex-col gap-2.5 rounded-[14px] p-[21px] shadow-[inset_0_0_0_1px_var(--color-line)]">
            <Bar w={90} />
            <Bar w={60} h={22} c="#e2e0e6" />
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-[1fr_1fr] gap-4 max-md:grid-cols-1">
        {[0, 1].map((i) => (
          <div key={i} className="flex h-[365px] flex-col gap-3.5 rounded-[14px] p-[21px] shadow-[inset_0_0_0_1px_var(--color-line)]">
            <Bar w={340} h={8} />
            {[230, 340, 340, 340, 230].map((w, k) => (
              <Bar key={k} w={w} h={8} c="#e2e0e6" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
