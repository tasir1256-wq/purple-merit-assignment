import { useParams } from 'react-router-dom'
import MiniSite from './onboarding/MiniSite'
import { DEFAULT_THEME, useStore } from '../context/StoreContext'

/** The creator's public page, opened from "Open" on the booking-link pill. */
export default function PublicSite() {
  const { handle } = useParams()
  const { state } = useStore()
  const theme = state.session?.theme ?? DEFAULT_THEME
  return (
    <div className="overflow-x-auto">
      <div className="mx-auto w-[1440px]">
        <MiniSite color={theme.color} font={theme.font} handle={handle} />
      </div>
    </div>
  )
}
