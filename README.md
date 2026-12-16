# Creators.app — Login & Booking flows

Front-end assignment for **Purple Merit Technologies** (Full Stack Developer role).
This is a pixel-focused React build of the login, onboarding and booking flows from the provided Figma file.

**Live demo:** _add your Vercel URL here_

## Stack

- **React 19 + TypeScript**, built with **Vite**
- **Tailwind CSS v4**: the Figma colour, shadow and font values live as tokens in `src/index.css`
- **React Router 7** (data router), which powers the "unsaved changes" navigation guard
- **Phosphor Icons**, the same icon set the design uses (`Icon/CalendarBlank`, `Icon/Handshake`, …)
- Fonts: **Geist** (UI), **Inter** (onboarding), **Manrope** (account block), and Figtree / DM Sans / Urbanist for the site-font picker

There is no backend. Accounts, the session and onboarding progress are kept in `localStorage` (`src/lib/store.tsx`), so the app runs entirely on Vercel's static hosting.

## Try it

| Flow | What to enter |
| --- | --- |
| Existing account | `aanya@example.com` / `Creator@123` |
| New account | any other email; the password needs 8+ characters with a letter, a number and a symbol |
| Phone sign-in | any 10-digit number; the OTP is `123456` (anything else shows the error state) |
| Taken usernames | `admin`, `maya`, `mayachen` |

A small **Demo** button (bottom-left) lists these values. It also has a fake clock for Kabir's call ("In 2h 15m" / "10 min before" / "Started"), so the join-window states and the "any page" call notifications can be seen without waiting.

## Screens implemented (Figma frame → route)

**01 — Creator Registration & Login**

| Figma frame | Route / state |
| --- | --- |
| Landing Page — Lo-Fi (Dummy) | `/` (also rendered blurred behind every auth card) |
| 3a Sign In or Sign Up (email / phone), Filled, Error (Invalid Email) | `/signin`, `/signin?mode=phone` |
| 3b Continue with Email (Existing Account), Filled, Error (Incorrect Password) | `/signin/password` |
| 3b-recovery-1 Reset Password, 3b-recovery-2 Check Your Inbox | `/signin/reset` |
| 3c Continue with Email (New Account), Filled, Error (Weak Password) | `/signin/create` |
| 3e OTP Verification, Filled, Error (Incorrect Code) | `/signin/otp` (paste, arrow keys, backspace, 30 s resend timer) |
| 3f Profile Completion PRO-001 / PRO-002, Upload Errors (too large / required / invalid type), Error (Username Taken + suggestions) | `/onboarding/profile` |
| 3f Crop Photo (After Upload), Crop Photo (Upload Failed) | modal with real drag-to-position, zoom and canvas export |
| 3g Your Website (Preview + Customize) | `/onboarding/website`; the colour and font choices update the live preview |

**Bookings**

| Figma frame | Route / state |
| --- | --- |
| C0 (alt) First-time intro | `/dashboard/bookings` until availability is saved once |
| C5 Availability tab | `/dashboard/bookings/availability` |
| C25 + Add hours (inline edit + time list with "In use" slots) | `+` on any day, or click an existing block to edit it |
| C26 Copy hours / C26b Copy again (days already match) | "Copy" on any day |
| C27 Add unavailable days (range calendar + affected-calls warning) | "Add unavailable days" |
| C40 Saving… / C40b Changes saved (toast) | "Save availability" |
| C41 Unsaved changes / C42 Switching tab with unsaved changes | leave the page, or open "Pricing" with unsaved edits |
| C1 Calls: Landing (Fans) | `/dashboard/bookings` after setup |
| C23 View details · Fan request (side panel) | "View details" |
| C36 Decline · Fan (modal), C32 After decline (toast + Undo) | "Decline" |
| C49 Upcoming call · More menu (⋯) | "⋯" on an upcoming call |
| C48 Join window open, C50 Call has started | Demo clock |
| C51 / C51b Any page: call notifications | Demo clock (shown on every dashboard page) |

## Notes and assumptions

- **Design values come straight from Figma.** Spacing, radii, colours, font sizes, line heights and shadows were read from the file's nodes, not eyeballed.
- The creator-site preview in 3g is built at its native 1440 px width and scaled with CSS `zoom: 0.5493`, which is the same scale Figma uses inside the 800 px browser frame. It scrolls inside the frame like the design implies.
- The **Pricing** tab and the **Past calls / Details** destinations are not designed in the file. Pricing uses the same card system; the others show a toast.
- Some frames disagree with each other (for example, sidebar items and the page title "Availability" vs "Availability & pricing"). In those cases I followed the most complete frame.
- Copy text is kept as written in Figma, including "GET STARTED · 2 STEPS + 2 s OPTIONAL".
- In the 3g site preview, the "Set Reminder" button overlaps the event date in Figma. Here it sits below the date instead.
- The layout is responsive down to mobile. On small screens the sidebar becomes a drawer and the cards stack.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

## Project structure

```
src/
  components/      Sidebar, shared UI (buttons, fields), modal/toast/popover helpers, DemoPanel
  lib/             store (mock auth + session), call data
  pages/
    Landing.tsx
    auth/          AuthLayout, SignIn, Password (existing / create / reset), Otp
    onboarding/    Profile, CropModal, Website, MiniSite (creator site preview)
    dashboard/     Dashboard shell, BookingsIntro, Calls, Availability, Placeholder
```

## Deploying

`vercel.json` rewrites every route to `index.html`, so deep links work. To deploy, import the repo in Vercel and keep the defaults (Framework: Vite, build `npm run build`, output `dist`).
