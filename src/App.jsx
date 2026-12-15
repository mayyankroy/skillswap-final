import React, { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'skillswap-demo-v2'
const MEMBER_KEY = 'skillswap-current-member-v2'
const ROLL_NUMBER = '2601030140'
const OWNER_NAME = 'Mayank Kumar Roy'

const DEMO_MEMBERS = [
  { id: 'mayank', name: OWNER_NAME, role: 'Student Member' },
  { id: 'rahul', name: 'Rahul Sharma', role: 'Student Member' },
  { id: 'ananya', name: 'Ananya Singh', role: 'Student Member' },
  { id: 'arjun', name: 'Arjun Mehta', role: 'Student Member' },
  { id: 'priya', name: 'Priya Verma', role: 'Student Member' },
  { id: 'karan', name: 'Karan Malhotra', role: 'Student Member' },
  { id: 'sneha', name: 'Sneha Gupta', role: 'Student Member' },
  { id: 'aman', name: 'Aman Verma', role: 'Student Member' },
  { id: 'rohit', name: 'Rohit Kumar', role: 'Student Member' },
  { id: 'neha', name: 'Neha Kapoor', role: 'Student Member' },
  { id: 'vikram', name: 'Vikram Singh', role: 'Student Member' },
  { id: 'ishita', name: 'Ishita Rao', role: 'Student Member' },
]

const OFFER_SEEDS = [
  { id: 'offer-1', title: 'Java Fundamentals', mentorId: 'rahul', category: 'Programming', level: 'Beginner', duration: 60, credits: 3, ratingSum: 24, ratingCount: 5, slotHour: 10 },
  { id: 'offer-2', title: 'UI/UX Design Basics', mentorId: 'ananya', category: 'Design', level: 'Beginner', duration: 60, credits: 2, ratingSum: 24.5, ratingCount: 5, slotHour: 12 },
  { id: 'offer-3', title: 'Excel for Beginners', mentorId: 'arjun', category: 'Business', level: 'Beginner', duration: 30, credits: 2, ratingSum: 23.5, ratingCount: 5, slotHour: 14 },
  { id: 'offer-4', title: 'Python Programming', mentorId: 'priya', category: 'Programming', level: 'Intermediate', duration: 60, credits: 4, ratingSum: 24.5, ratingCount: 5, slotHour: 16 },
  { id: 'offer-5', title: 'Graphic Design', mentorId: 'karan', category: 'Design', level: 'Beginner', duration: 30, credits: 2, ratingSum: 23, ratingCount: 5, slotHour: 11, fullyBooked: true },
  { id: 'offer-6', title: 'Digital Marketing', mentorId: 'sneha', category: 'Marketing', level: 'Intermediate', duration: 60, credits: 3, ratingSum: 24, ratingCount: 5, slotHour: 15 },
  { id: 'offer-7', title: 'Public Speaking', mentorId: 'aman', category: 'Communication', level: 'Beginner', duration: 30, credits: 1, ratingSum: 22.5, ratingCount: 5, slotHour: 9 },
  { id: 'offer-8', title: 'Advanced JavaScript', mentorId: 'rohit', category: 'Programming', level: 'Advanced', duration: 60, credits: 5, ratingSum: 24.5, ratingCount: 5, slotHour: 17 },
  { id: 'offer-9', title: 'Video Editing', mentorId: 'neha', category: 'Design', level: 'Intermediate', duration: 60, credits: 3, ratingSum: 23.5, ratingCount: 5, slotHour: 13 },
  { id: 'offer-10', title: 'Startup Basics', mentorId: 'mayank', category: 'Business', level: 'Beginner', duration: 60, credits: 2, ratingSum: 25, ratingCount: 5, slotHour: 10 },
  { id: 'offer-11', title: 'Machine Learning', mentorId: 'vikram', category: 'Programming', level: 'Advanced', duration: 60, credits: 5, ratingSum: 24, ratingCount: 5, slotHour: 18 },
  { id: 'offer-12', title: 'Content Writing', mentorId: 'ishita', category: 'Communication', level: 'Intermediate', duration: 30, credits: 2, ratingSum: 23, ratingCount: 5, slotHour: 16, fullyBooked: true },
]

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function makeFutureSlots(hour, fullyBooked = false) {
  const slots = []
  for (let day = 1; day <= 7; day += 1) {
    const date = new Date()
    date.setDate(date.getDate() + day)
    date.setHours(hour, 0, 0, 0)
    slots.push(date.toISOString())
  }
  return fullyBooked ? slots.slice(0, 1) : slots.slice(0, 4)
}

function createInitialData() {
  return {
    members: DEMO_MEMBERS,
    offers: OFFER_SEEDS.map((seed) => ({
      ...seed,
      mentorName: DEMO_MEMBERS.find((member) => member.id === seed.mentorId)?.name || 'Student Mentor',
      timeSlots: makeFutureSlots(seed.slotHour, seed.fullyBooked),
    })),
    sessions: [],
    ledger: [],
  }
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (parsed?.members && parsed?.offers && parsed?.sessions && parsed?.ledger) return parsed
    }
  } catch (error) {
    console.warn('Could not read saved SkillSwap data. Loading demo data.', error)
  }
  return createInitialData()
}

function formatDateTime(value) {
  return new Date(value).toLocaleString([], {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  })
}

function formatDate(value) {
  return new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
}

function getBalance(data, memberId) {
  return 10 + data.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((total, entry) => total + entry.amount, 0)
}

function getAverageRating(offer) {
  return offer.ratingCount ? (offer.ratingSum / offer.ratingCount).toFixed(1) : 'New'
}

function slotIsAvailable(data, offer, slot) {
  if (offer.fullyBooked) return false
  const alreadyUsed = data.sessions.some((session) =>
    session.offerId === offer.id && session.startAt === slot && session.status !== 'Cancelled'
  )
  return new Date(slot).getTime() > Date.now() && !alreadyUsed
}

function intervalsOverlap(startA, durationA, startB, durationB) {
  const aStart = new Date(startA).getTime()
  const bStart = new Date(startB).getTime()
  const aEnd = aStart + durationA * 60000
  const bEnd = bStart + durationB * 60000
  return aStart < bEnd && bStart < aEnd
}

function App() {
  const [data, setData] = useState(loadData)
  const [, setClock] = useState(Date.now())
  const [currentMemberId, setCurrentMemberId] = useState(() => localStorage.getItem(MEMBER_KEY) || 'mayank')
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [level, setLevel] = useState('All')
  const [sort, setSort] = useState('default')
  const [selectedOfferId, setSelectedOfferId] = useState('')
  const [selectedSlot, setSelectedSlot] = useState('')
  const [ratingForSession, setRatingForSession] = useState({})
  const [newOffer, setNewOffer] = useState({ title: '', category: 'Programming', level: 'Beginner', duration: '60', credits: '2', slot: '' })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  // Refresh time-based UI so mentor completion unlocks after a session starts.
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 15000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem(MEMBER_KEY, currentMemberId)
  }, [currentMemberId])

  const currentMember = data.members.find((member) => member.id === currentMemberId) || data.members[0]
  const balance = getBalance(data, currentMember.id)
  const myLearningSessions = data.sessions.filter((session) => session.learnerId === currentMember.id)
  const myTeachingSessions = data.sessions.filter((session) => session.mentorId === currentMember.id)
  const myOffers = data.offers.filter((offer) => offer.mentorId === currentMember.id)
  const activeBookings = myLearningSessions.filter((session) => session.status === 'Booked')
  const upcomingSessions = activeBookings.filter((session) => new Date(session.startAt).getTime() > Date.now())

  const filteredOffers = useMemo(() => {
    const result = data.offers.filter((offer) => {
      const mentorName = data.members.find((member) => member.id === offer.mentorId)?.name || offer.mentorName
      const matchesSearch = `${offer.title} ${mentorName}`.toLowerCase().includes(search.toLowerCase().trim())
      const matchesCategory = category === 'All' || offer.category === category
      const matchesLevel = level === 'All' || offer.level === level
      return matchesSearch && matchesCategory && matchesLevel
    })
    return result.sort((a, b) => {
      if (sort === 'cost-low') return a.credits - b.credits
      if (sort === 'cost-high') return b.credits - a.credits
      if (sort === 'rating') {
        const ratingA = a.ratingCount ? a.ratingSum / a.ratingCount : 0
        const ratingB = b.ratingCount ? b.ratingSum / b.ratingCount : 0
        return ratingB - ratingA
      }
      return a.title.localeCompare(b.title)
    })
  }, [data.offers, data.members, search, category, level, sort])

  function showNotice(message) {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 4500)
  }

  function handleBook(offerId) {
    const offer = data.offers.find((item) => item.id === offerId)
    if (!offer) return showNotice('That skill offer could not be found.')
    if (offer.mentorId === currentMember.id) return showNotice('You cannot book your own offer.')
    if (!selectedSlot || !offer.timeSlots.includes(selectedSlot)) return showNotice('Please choose an available time slot.')
    if (new Date(selectedSlot).getTime() <= Date.now()) return showNotice('This slot is in the past. Choose another slot.')
    if (!slotIsAvailable(data, offer, selectedSlot)) return showNotice('Sorry, this slot has already been taken.')
    if (balance < offer.credits) return showNotice('Not enough credits. Earn credits by teaching a session first.')
    if (activeBookings.length >= 3) return showNotice('Booking limit reached. You can have only 3 active bookings at a time.')
    const hasOverlap = activeBookings.some((session) => {
      const existingOffer = data.offers.find((item) => item.id === session.offerId)
      return existingOffer && intervalsOverlap(selectedSlot, offer.duration, session.startAt, existingOffer.duration)
    })
    if (hasOverlap) return showNotice('You already have another session during this time.')

    const bookingId = `SS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    const session = {
      id: makeId('session'), bookingId, offerId: offer.id, title: offer.title,
      learnerId: currentMember.id, learnerName: currentMember.name,
      mentorId: offer.mentorId, mentorName: data.members.find((member) => member.id === offer.mentorId)?.name || offer.mentorName,
      startAt: selectedSlot, duration: offer.duration, credits: offer.credits,
      status: 'Booked', createdAt: new Date().toISOString(), rating: null,
    }
    const ledgerEntry = {
      id: makeId('ledger'), memberId: currentMember.id, type: 'Booking', amount: -offer.credits,
      date: new Date().toISOString(), sessionId: session.id, bookingId, description: `Booked ${offer.title}`,
    }
    setData((previous) => ({ ...previous, sessions: [...previous.sessions, session], ledger: [...previous.ledger, ledgerEntry] }))
    setSelectedOfferId('')
    setSelectedSlot('')
    showNotice(`Booking confirmed! Your booking ID is ${bookingId}.`)
    setActiveTab('My Sessions')
  }

  function cancelSession(session) {
    if (session.status !== 'Booked') return showNotice('Only booked sessions can be cancelled.')
    const hoursUntilStart = (new Date(session.startAt).getTime() - Date.now()) / 3600000
    const refund = hoursUntilStart >= 2 ? session.credits : Math.floor(session.credits / 2)
    const updatedSession = { ...session, status: 'Cancelled', cancelledAt: new Date().toISOString(), refund }
    const ledgerEntry = {
      id: makeId('ledger'), memberId: session.learnerId, type: 'Refund', amount: refund,
      date: new Date().toISOString(), sessionId: session.id, bookingId: session.bookingId,
      description: `Cancellation refund for ${session.title}`,
    }
    setData((previous) => ({
      ...previous,
      sessions: previous.sessions.map((item) => item.id === session.id ? updatedSession : item),
      ledger: [...previous.ledger, ledgerEntry],
    }))
    showNotice(`Session cancelled. ${refund} credit${refund === 1 ? '' : 's'} refunded. The slot is available again.`)
  }

  function completeSession(session) {
    if (session.mentorId !== currentMember.id) return showNotice('Only the mentor can complete this session.')
    if (session.status !== 'Booked') return showNotice('Only booked sessions can be marked completed.')
    if (new Date(session.startAt).getTime() > Date.now()) return showNotice('You can complete a session only after its start time.')
    const ledgerEntry = {
      id: makeId('ledger'), memberId: session.mentorId, type: 'Earning', amount: session.credits,
      date: new Date().toISOString(), sessionId: session.id, bookingId: session.bookingId,
      description: `Earned from ${session.title}`,
    }
    setData((previous) => ({
      ...previous,
      sessions: previous.sessions.map((item) => item.id === session.id ? { ...item, status: 'Completed', completedAt: new Date().toISOString() } : item),
      ledger: [...previous.ledger, ledgerEntry],
    }))
    showNotice(`${session.title} marked completed. ${session.credits} credits added to your wallet.`)
  }

  function submitRating(session) {
    const rating = Number(ratingForSession[session.id])
    if (session.status !== 'Completed') return showNotice('You can rate only completed sessions.')
    if (session.rating) return showNotice('You have already rated this session.')
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return showNotice('Choose a rating from 1 to 5 stars.')
    setData((previous) => ({
      ...previous,
      sessions: previous.sessions.map((item) => item.id === session.id ? { ...item, rating } : item),
      offers: previous.offers.map((offer) => offer.id === session.offerId
        ? { ...offer, ratingSum: offer.ratingSum + rating, ratingCount: offer.ratingCount + 1 }
        : offer),
    }))
    showNotice('Thanks! Your rating has been recorded.')
  }

  function createOffer(event) {
    event.preventDefault()
    const title = newOffer.title.trim()
    const credits = Number(newOffer.credits)
    const duration = Number(newOffer.duration)
    const slotTime = new Date(newOffer.slot).getTime()
    if (!title) return showNotice('Please enter a skill title.')
    if (!newOffer.category || !newOffer.level) return showNotice('Please select a category and level.')
    if (![30, 60].includes(duration)) return showNotice('Session duration must be 30 or 60 minutes.')
    if (!Number.isInteger(credits) || credits < 1 || credits > 5) return showNotice('Credit cost must be between 1 and 5.')
    if (!newOffer.slot || Number.isNaN(slotTime) || slotTime <= Date.now()) return showNotice('Add at least one valid future time slot.')
    if (slotTime > Date.now() + 7 * 24 * 60 * 60 * 1000) return showNotice('Choose a time slot within the next 7 days.')
    const id = makeId('offer')
    const offer = {
      id, title, mentorId: currentMember.id, mentorName: currentMember.name,
      category: newOffer.category, level: newOffer.level, duration, credits,
      ratingSum: 0, ratingCount: 0, timeSlots: [new Date(slotTime).toISOString()],
    }
    setData((previous) => ({ ...previous, offers: [offer, ...previous.offers] }))
    setNewOffer({ title: '', category: 'Programming', level: 'Beginner', duration: '60', credits: '2', slot: '' })
    showNotice('Your skill offer has been published!')
    setActiveTab('Marketplace')
  }

  function resetDemo() {
    const confirmed = window.confirm('Reset SkillSwap to its original demo data? All demo bookings, offers and transactions will be removed.')
    if (!confirmed) return
    const fresh = createInitialData()
    setData(fresh)
    setCurrentMemberId('mayank')
    setSearch('')
    setCategory('All')
    setLevel('All')
    setSort('default')
    setActiveTab('Dashboard')
    showNotice('Demo data has been reset.')
  }

  function exportLedger() {
    const rows = [['Date', 'Type', 'Amount', 'Booking ID', 'Description']]
    data.ledger.filter((entry) => entry.memberId === currentMember.id).forEach((entry) => {
      rows.push([entry.date, entry.type, entry.amount, entry.bookingId || '', entry.description])
    })
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `skillswap-ledger-${currentMember.id}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const selectedOffer = data.offers.find((offer) => offer.id === selectedOfferId)
  const selectedOfferSlots = selectedOffer ? selectedOffer.timeSlots.filter((slot) => slotIsAvailable(data, selectedOffer, slot)) : []

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">S</span><span>SkillSwap<span className="brand-dot">.</span></span></div>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {[
            ['Dashboard', '▦'], ['Marketplace', '⌕'], ['My Sessions', '◷'], ['Wallet', '◈'], ['Mentor Desk', '✧'],
          ].map(([label, icon]) => (
            <button key={label} className={`nav-item ${activeTab === label ? 'active' : ''}`} onClick={() => setActiveTab(label)}>
              <span className="nav-icon">{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="roll-label">PROJECT ROLL NUMBER</div>
          <strong>{ROLL_NUMBER}</strong>
          <p>Teach one hour. Learn one hour.</p>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div><div className="eyebrow">PEER LEARNING COMMUNITY</div><h1>{activeTab}</h1></div>
          <div className="topbar-actions">
            <label className="member-switcher"><span>Demo member</span>
              <select value={currentMember.id} onChange={(event) => { setCurrentMemberId(event.target.value); setSelectedOfferId(''); setSelectedSlot('') }}>
                {data.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
              </select>
            </label>
            <div className="user-avatar" title={currentMember.name}>{currentMember.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>
          </div>
        </header>

        {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}

        {activeTab === 'Dashboard' && (
          <>
            <section className="hero-panel">
              <div className="hero-copy"><div className="hero-kicker">YOUR SKILLS HAVE VALUE</div>
                <h2>Learn something new.<br /><span>Teach what you know.</span></h2>
                <p>Exchange skills with fellow students. Share what you know, discover what you can learn, and grow together with time credits.</p>
                <button className="btn btn-light" onClick={() => setActiveTab('Marketplace')}>Explore marketplace <span>→</span></button>
              </div>
              <div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-spark">✦</div><div className="hero-book">↗</div></div>
            </section>
            <section className="stats-grid">
              <StatCard icon="◈" label="Available credits" value={balance} helper="Your current balance" />
              <StatCard icon="◷" label="Active bookings" value={activeBookings.length} helper="Maximum 3 at a time" />
              <StatCard icon="✧" label="My skill offers" value={myOffers.length} helper="Skills you teach" />
              <StatCard icon="✓" label="Completed sessions" value={myLearningSessions.filter((session) => session.status === 'Completed').length} helper="Your learning history" />
            </section>
            <section className="content-section">
              <div className="section-title-row"><div><div className="eyebrow">START EXPLORING</div><h2>Popular skills</h2></div><button className="text-button" onClick={() => setActiveTab('Marketplace')}>Browse all skills →</button></div>
              <div className="offer-grid">{data.offers.slice(0, 3).map((offer) => <OfferCard key={offer.id} offer={offer} members={data.members} data={data} onBook={() => { setActiveTab('Marketplace'); setSelectedOfferId(offer.id) }} currentMemberId={currentMember.id} />)}</div>
            </section>
          </>
        )}

        {activeTab === 'Marketplace' && (
          <section className="content-section page-section">
            <div className="section-intro"><div className="eyebrow">FIND YOUR NEXT SKILL</div><h2>Explore the marketplace</h2><p>Learn from other students or find someone who wants to learn what you can teach.</p></div>
            <div className="filter-panel">
              <label className="search-field"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by skill or mentor..." /></label>
              <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category"><option>All</option>{['Programming', 'Design', 'Business', 'Marketing', 'Communication'].map((item) => <option key={item}>{item}</option>)}</select>
              <select value={level} onChange={(event) => setLevel(event.target.value)} aria-label="Filter by level"><option>All</option>{['Beginner', 'Intermediate', 'Advanced'].map((item) => <option key={item}>{item}</option>)}</select>
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort offers"><option value="default">Sort: Featured</option><option value="cost-low">Credits: Low to high</option><option value="cost-high">Credits: High to low</option><option value="rating">Highest rated</option></select>
            </div>
            <div className="results-row"><span><strong>{filteredOffers.length}</strong> skill offers</span><button className="text-button" onClick={() => { setSearch(''); setCategory('All'); setLevel('All'); setSort('default') }}>Clear filters</button></div>
            {filteredOffers.length ? <div className="offer-grid">{filteredOffers.map((offer) => <OfferCard key={offer.id} offer={offer} members={data.members} data={data} currentMemberId={currentMember.id} onBook={() => { setSelectedOfferId(offer.id); setSelectedSlot('') }} />)}</div> : <EmptyState title="No skills found" text="Try a different search term or clear your filters." />}
            {selectedOffer && <div className="booking-panel" id="booking-panel"><div><div className="eyebrow">BOOK A LEARNING SESSION</div><h3>{selectedOffer.title}</h3><p>{selectedOffer.credits} credits · {selectedOffer.duration} minutes · Mentor: {selectedOffer.mentorName || data.members.find((member) => member.id === selectedOffer.mentorId)?.name}</p></div>
              {selectedOffer.mentorId === currentMember.id ? <p className="inline-warning">You cannot book your own offer.</p> : <div className="booking-controls"><label>Choose an available time<select value={selectedSlot} onChange={(event) => setSelectedSlot(event.target.value)}><option value="">Select a slot</option>{selectedOfferSlots.map((slot) => <option key={slot} value={slot}>{formatDateTime(slot)}</option>)}</select></label><button className="btn btn-primary" onClick={() => handleBook(selectedOffer.id)} disabled={!selectedOfferSlots.length}>Confirm booking</button></div>}
              <button className="panel-close" onClick={() => { setSelectedOfferId(''); setSelectedSlot('') }} aria-label="Close booking panel">×</button>
            </div>}
          </section>
        )}

        {activeTab === 'Wallet' && (
          <section className="content-section page-section">
            <div className="section-intro"><div className="eyebrow">YOUR TIME-CREDIT ACCOUNT</div><h2>Credit wallet</h2><p>Every credit movement is recorded below. Your starting balance is 10 credits.</p></div>
            <div className="wallet-summary"><div><div className="wallet-caption">AVAILABLE BALANCE</div><div className="wallet-balance">{balance}<span> credits</span></div><p>Starting credits + all ledger transactions</p></div><div className="wallet-symbol">◈</div></div>
            <div className="section-title-row ledger-heading"><div><h3>Transaction history</h3><p>Bookings, refunds and mentor earnings</p></div><button className="btn btn-outline" onClick={exportLedger}>↓ Export CSV</button></div>
            <div className="table-wrap"><table><thead><tr><th>Transaction</th><th>Date</th><th>Booking ID</th><th>Amount</th></tr></thead><tbody>
              {data.ledger.filter((entry) => entry.memberId === currentMember.id).slice().sort((a, b) => new Date(b.date) - new Date(a.date)).map((entry) => <tr key={entry.id}><td><span className={`transaction-icon ${entry.type.toLowerCase()}`}>{entry.type === 'Booking' ? '↗' : entry.type === 'Refund' ? '↩' : '↙'}</span><span className="transaction-name">{entry.description}</span></td><td>{formatDate(entry.date)}</td><td>{entry.bookingId || '—'}</td><td className={entry.amount >= 0 ? 'amount-positive' : 'amount-negative'}>{entry.amount > 0 ? '+' : ''}{entry.amount} credits</td></tr>)}
              {!data.ledger.some((entry) => entry.memberId === currentMember.id) && <tr><td colSpan="4" className="table-empty">No transactions yet. Book or teach a session to get started.</td></tr>}
            </tbody></table></div>
          </section>
        )}

        {activeTab === 'My Sessions' && (
          <section className="content-section page-section">
            <div className="section-intro"><div className="eyebrow">YOUR LEARNING SCHEDULE</div><h2>My sessions</h2><p>Track your booked, completed and cancelled learning sessions.</p></div>
            {myLearningSessions.length ? <div className="session-list">{myLearningSessions.slice().sort((a, b) => new Date(a.startAt) - new Date(b.startAt)).map((session) => <SessionCard key={session.id} session={session} mode="learner" onCancel={() => cancelSession(session)} rating={ratingForSession[session.id] || ''} onRatingChange={(value) => setRatingForSession((previous) => ({ ...previous, [session.id]: value }))} onRate={() => submitRating(session)} />)}</div> : <EmptyState title="No sessions yet" text="Visit the marketplace and book a skill session to see it here." action={() => setActiveTab('Marketplace')} actionLabel="Explore marketplace" />}
          </section>
        )}

        {activeTab === 'Mentor Desk' && (
          <section className="content-section page-section">
            <div className="section-intro"><div className="eyebrow">SHARE WHAT YOU KNOW</div><h2>Mentor desk</h2><p>Create a skill offer and manage bookings made by other students.</p></div>
            <div className="mentor-layout">
              <form className="create-offer-form" onSubmit={createOffer}>
                <div className="form-heading"><div className="form-icon">＋</div><div><h3>Create a skill offer</h3><p>List a skill you can teach to other students.</p></div></div>
                <label>Skill title<input value={newOffer.title} onChange={(event) => setNewOffer({ ...newOffer, title: event.target.value })} placeholder="e.g. Introduction to Python" maxLength="70" required /></label>
                <div className="form-two-col"><label>Category<select value={newOffer.category} onChange={(event) => setNewOffer({ ...newOffer, category: event.target.value })}>{['Programming', 'Design', 'Business', 'Marketing', 'Communication'].map((item) => <option key={item}>{item}</option>)}</select></label><label>Level<select value={newOffer.level} onChange={(event) => setNewOffer({ ...newOffer, level: event.target.value })}>{['Beginner', 'Intermediate', 'Advanced'].map((item) => <option key={item}>{item}</option>)}</select></label></div>
                <div className="form-two-col"><label>Duration<select value={newOffer.duration} onChange={(event) => setNewOffer({ ...newOffer, duration: event.target.value })}><option value="30">30 minutes</option><option value="60">60 minutes</option></select></label><label>Credit cost<select value={newOffer.credits} onChange={(event) => setNewOffer({ ...newOffer, credits: event.target.value })}>{[1, 2, 3, 4, 5].map((item) => <option key={item} value={item}>{item} credits</option>)}</select></label></div>
                <label>First available slot<input type="datetime-local" value={newOffer.slot} onChange={(event) => setNewOffer({ ...newOffer, slot: event.target.value })} required /></label>
                <button className="btn btn-primary btn-full" type="submit">Publish skill offer <span>→</span></button>
                <p className="form-hint">At least one future slot is required. You can create additional offers any time.</p>
              </form>
              <div className="mentor-bookings"><div className="section-title-row"><div><h3>Bookings on my offers</h3><p>Sorted by session start time</p></div><span className="count-pill">{myTeachingSessions.length}</span></div>
                {myTeachingSessions.length ? myTeachingSessions.slice().sort((a, b) => new Date(a.startAt) - new Date(b.startAt)).map((session) => <SessionCard key={session.id} session={session} mode="mentor" onComplete={() => completeSession(session)} />) : <EmptyState title="No learner bookings yet" text="Your bookings will appear here when a student books one of your offers." />}
              </div>
            </div>
          </section>
        )}

        <footer className="app-footer"><span>SkillSwap · Peer Skill Exchange & Time-Credit Platform</span><span>Roll No. {ROLL_NUMBER}</span><button onClick={resetDemo}>Reset demo data</button></footer>
      </main>
    </div>
  )
}

function StatCard({ icon, label, value, helper }) {
  return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-helper">{helper}</div></div>
}

function OfferCard({ offer, members, data, currentMemberId, onBook }) {
  const mentor = members.find((member) => member.id === offer.mentorId)?.name || offer.mentorName || 'Student Mentor'
  const availableSlots = offer.timeSlots.filter((slot) => slotIsAvailable(data, offer, slot)).length
  const isOwnOffer = offer.mentorId === currentMemberId
  const isBooked = availableSlots === 0
  return <article className="offer-card">
    <div className="offer-card-top"><span className="category-chip">{offer.category}</span><span className="rating">★ {getAverageRating(offer)}</span></div>
    <div className="offer-symbol">{offer.category === 'Programming' ? '⌘' : offer.category === 'Design' ? '◩' : offer.category === 'Business' ? '↗' : offer.category === 'Marketing' ? '◉' : '✳'}</div>
    <h3>{offer.title}</h3><p className="mentor-name">Mentor · {mentor}</p>
    <div className="offer-meta"><span>{offer.level}</span><span>{offer.duration} min</span><span>{offer.credits} credits</span></div>
    <div className="offer-card-bottom"><span className={isBooked ? 'slot-closed' : 'slot-open'}>{isBooked ? 'Fully booked' : `${availableSlots} open slot${availableSlots === 1 ? '' : 's'}`}</span><button className="btn btn-small" disabled={isBooked || isOwnOffer} onClick={onBook}>{isOwnOffer ? 'Your offer' : isBooked ? 'Fully booked' : 'Book session'}</button></div>
  </article>
}

function SessionCard({ session, mode, onCancel, onComplete, rating, onRatingChange, onRate }) {
  return <article className="session-card">
    <div className="session-main"><div className="session-date-icon"><strong>{new Date(session.startAt).getDate()}</strong><span>{new Date(session.startAt).toLocaleDateString([], { month: 'short' })}</span></div><div className="session-info"><h3>{session.title}</h3><p>{mode === 'learner' ? `Mentor: ${session.mentorName}` : `Learner: ${session.learnerName}`}</p><p className="session-time">{formatDateTime(session.startAt)} · {session.duration} min · {session.credits} credits</p><small>Booking ID: {session.bookingId}</small></div></div>
    <div className="session-actions"><span className={`status-pill ${session.status.toLowerCase()}`}>{session.status}</span>
      {mode === 'learner' && session.status === 'Booked' && <button className="btn btn-danger-outline" onClick={onCancel}>Cancel session</button>}
      {mode === 'learner' && session.status === 'Completed' && !session.rating && <div className="rating-control"><select value={rating} onChange={(event) => onRatingChange(event.target.value)} aria-label="Choose rating"><option value="">Rate session</option>{[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} star{value > 1 ? 's' : ''}</option>)}</select><button className="btn btn-small" onClick={onRate}>Submit</button></div>}
      {mode === 'learner' && session.rating && <span className="rated-label">Rated ★ {session.rating}/5</span>}
      {mode === 'mentor' && session.status === 'Booked' && <button className="btn btn-small" onClick={onComplete} disabled={new Date(session.startAt).getTime() > Date.now()}>Mark completed</button>}
    </div>
  </article>
}

function EmptyState({ title, text, action, actionLabel }) {
  return <div className="empty-state"><div className="empty-icon">✧</div><h3>{title}</h3><p>{text}</p>{action && <button className="btn btn-primary" onClick={action}>{actionLabel || 'Continue'}</button>}</div>
}

export default App
