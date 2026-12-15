# SkillSwap — Peer Skill Exchange & Time-Credit Platform

A browser-based React + Vite demo application for the SkillSwap college problem statement.

## Start locally

Requirements: Node.js 20.19+ (Node 24 is fine) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Build for deployment

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Included modules

- Dashboard with demo member switcher and roll number `2601030140`
- Marketplace with 12 seeded offers, search, category/level filters, sorting, open-slot availability and self-booking prevention
- Each demo member starts with 10 credits
- Wallet balance is calculated from the starting 10 credits plus every ledger entry
- Booking creates a unique booking ID and immediately deducts learner credits
- Booking validations: insufficient credits, own offer, taken/past slot, 3-active-booking limit and overlapping sessions
- My Sessions with booked/completed/cancelled states and cancellation refunds
- Cancellation refund: full at least 2 hours before the start; otherwise 50%, rounded down
- Cancellation releases the selected slot
- Mentor Desk to create valid offers with a future slot within 7 days, view bookings and complete sessions only at/after start time
- Mentor earns credits only when a session is completed
- One rating per completed learner session; offer average rating updates
- LocalStorage persistence, reset-demo control and CSV ledger export
- Responsive desktop and mobile layout

## Demo usage

Use the member selector in the top-right to switch between fictional members and test both sides of an exchange. The starting member is Mayank Kumar Roy. His roll number is visible in the sidebar and footer.

To test mentor actions, switch to the mentor after booking a session. The completion button stays disabled until the session start time. This follows the real-time rule in the assignment.

## Deployment on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the framework preset as **Vite**.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Click **Deploy**.

No environment variables or sign-in are needed to use the demo website.

## Important note

This is a client-side demo for a sample-data assignment. LocalStorage keeps data in the same browser/device; it is not a shared multi-user database. Reset demo data from the footer if you want to restore the original sample state.
