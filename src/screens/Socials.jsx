import { useState, useMemo } from 'react'
import SocialCard from '../components/SocialCard'

export const INITIAL_SOCIALS_DATA = [
    { id: 1, hostName: 'Ahan', title: 'Sop ahan', location: 'sop ikan ahan', date: 'Fri, Mar 6', time: '20:19', currentSlots: 1, totalSlots: 12, price: '300K', isoDate: '2026-03-06' },
    { id: 2, hostName: 'Ahan', title: 'Ahan meet', location: 'Holywings Gatsu', date: 'Sat, Mar 7', time: '21:00', currentSlots: 4, totalSlots: 10, price: '150K', isoDate: '2026-03-07' },
    { id: 3, hostName: 'Kevin', title: 'TGIF Drinks!', location: "Helen's Night Mart", date: 'Fri, Mar 8', time: '21:00', currentSlots: 5, totalSlots: 8, price: '200K', isoDate: '2026-03-08' },
    { id: 4, hostName: 'Amanda', title: 'Birthday Celebration', location: 'Dragonfly', date: 'Sat, Mar 9', time: '23:00', currentSlots: 12, totalSlots: 15, price: '500K', isoDate: '2026-03-09' },
    { id: 5, hostName: 'Reza', title: 'Afterwork Chillout', location: 'Lucy in the Sky', date: 'Thu, Mar 13', time: '19:00', currentSlots: 4, totalSlots: 10, price: '100K', isoDate: '2026-03-13' },
]

// Generate next 14 days as date pills
function generateDatePills(meets) {
    const pills = [{ label: 'Today', sub: '', isoDate: 'today', isSpecial: true }]
    const today = new Date('2026-03-06')
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    for (let i = 0; i < 14; i++) {
        const d = new Date(today)
        d.setDate(today.getDate() + i)
        const iso = d.toISOString().split('T')[0]
        pills.push({
            label: dayNames[d.getDay()],
            sub: `${monthNames[d.getMonth()]} ${d.getDate()}`,
            isoDate: iso,
            isSpecial: false,
            hasEvents: meets?.some(s => s.isoDate === iso) || false
        })
    }
    return pills
}

const DATE_PILLS = generateDatePills([]) // We'll pass empty array to initial generation to avoid reference cycle

export default function Socials({ setActiveTab, setSelectedMeet, meets, profile, meetParticipants }) {
    const [search, setSearch] = useState('')
    const [selectedDate, setSelectedDate] = useState(null) // null = show all

    const filtered = useMemo(() => {
        let result = meets || []

        if (selectedDate === 'today') {
            result = result.filter(s => s.isoDate === '2026-03-06')
        } else if (selectedDate) {
            result = result.filter(s => s.isoDate === selectedDate)
        }

        if (search.trim()) {
            const q = search.toLowerCase()
            result = result.filter(s =>
                s.title.toLowerCase().includes(q) ||
                s.location.toLowerCase().includes(q) ||
                s.hostName.toLowerCase().includes(q)
            )
        }

        // Sort chronologically (closest to today first)
        result.sort((a, b) => new Date(a.isoDate) - new Date(b.isoDate))

        return result
    }, [meets, search, selectedDate])

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '80px' }}>

            {/* Header */}
            <div style={{ padding: '20px 16px 0' }}>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>Socials</h1>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Find open tables and meet new people</p>
            </div>

            {/* Search bar */}
            <div style={{ padding: '14px 16px 0' }}>
                <div style={{ position: 'relative' }}>
                    <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                        width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by title, host, or venue..."
                        style={{
                            width: '100%', padding: '11px 12px 11px 36px', fontSize: '0.85rem',
                            borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border-color)', color: 'var(--text-primary)'
                        }}
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            style={{
                                position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                                background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                                fontSize: '1rem', lineHeight: 1
                            }}
                        >✕</button>
                    )}
                </div>
            </div>

            {/* ── Date Pill Selector ── */}
            <div style={{ padding: '12px 0 0' }}>
                <div
                    className="hide-scrollbar"
                    style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '0 16px 4px' }}
                >
                    {/* All pill */}
                    <button
                        onClick={() => setSelectedDate(null)}
                        style={{
                            flexShrink: 0,
                            padding: '8px 18px',
                            borderRadius: 'var(--border-radius-full)',
                            border: selectedDate === null ? 'none' : '1px solid var(--border-color)',
                            backgroundColor: selectedDate === null ? 'var(--primary-orange)' : 'var(--bg-card)',
                            color: selectedDate === null ? 'white' : 'var(--text-secondary)',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: 'var(--font-family)',
                            boxShadow: selectedDate === null ? 'var(--shadow-orange)' : 'none',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        All
                    </button>

                    {DATE_PILLS.map(pill => {
                        const isActive = selectedDate === pill.isoDate
                        return (
                            <button
                                key={pill.isoDate}
                                onClick={() => setSelectedDate(isActive ? null : pill.isoDate)}
                                style={{
                                    flexShrink: 0,
                                    display: 'flex',
                                    flexDirection: pill.isSpecial ? 'row' : 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: pill.isSpecial ? '6px' : '2px',
                                    padding: pill.isSpecial ? '8px 18px' : '8px 14px',
                                    minWidth: pill.isSpecial ? 'auto' : '52px',
                                    borderRadius: 'var(--border-radius-full)',
                                    border: isActive ? 'none' : '1px solid var(--border-color)',
                                    backgroundColor: isActive ? 'var(--primary-orange)' : pill.hasEvents ? 'rgba(255,107,0,0.08)' : 'var(--bg-card)',
                                    cursor: 'pointer',
                                    fontFamily: 'var(--font-family)',
                                    position: 'relative',
                                    boxShadow: isActive ? 'var(--shadow-orange)' : 'none',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <span style={{
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    color: isActive ? 'white' : pill.hasEvents ? 'var(--primary-orange)' : 'var(--text-secondary)'
                                }}>
                                    {pill.label}
                                </span>
                                {!pill.isSpecial && (
                                    <span style={{
                                        fontSize: '0.65rem',
                                        fontWeight: 500,
                                        color: isActive ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)'
                                    }}>
                                        {pill.sub.split(' ')[1]} {/* just the number */}
                                    </span>
                                )}
                                {/* Orange dot if has events and not active */}
                                {pill.hasEvents && !isActive && (
                                    <span style={{
                                        position: 'absolute',
                                        top: 4,
                                        right: 6,
                                        width: 5,
                                        height: 5,
                                        backgroundColor: 'var(--primary-orange)',
                                        borderRadius: '50%'
                                    }} />
                                )}
                            </button>
                        )
                    })}
                </div>

                {/* Active filter label */}
                {selectedDate && (
                    <div style={{ padding: '8px 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            Showing tables for: <strong style={{ color: 'var(--primary-orange)' }}>
                                {DATE_PILLS.find(p => p.isoDate === selectedDate)?.isSpecial
                                    ? 'Today'
                                    : DATE_PILLS.find(p => p.isoDate === selectedDate)?.sub || selectedDate}
                            </strong>
                        </span>
                        <button
                            onClick={() => setSelectedDate(null)}
                            style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: 'var(--text-muted)', fontSize: '0.78rem', padding: 0,
                                fontFamily: 'var(--font-family)'
                            }}
                        >
                            Clear ✕
                        </button>
                    </div>
                )}
            </div>

            {/* "Got a table tonight?" Banner */}
            <div style={{
                margin: '14px 16px 16px',
                backgroundColor: 'var(--bg-card-2)', border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-lg)', padding: '14px 16px',
                display: 'flex', alignItems: 'center', gap: '12px'
            }}>
                <div style={{
                    width: 42, height: 42, borderRadius: '50%',
                    backgroundColor: profile?.photoUrl ? 'transparent' : 'var(--primary-orange-dim)',
                    border: '1.5px solid var(--primary-orange)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    overflow: 'hidden'
                }}>
                    {profile?.photoUrl
                        ? <img src={profile.photoUrl} alt="you" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                    }
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Got a table tonight?</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Post your meet & find people to party with</div>
                </div>
                <button
                    onClick={() => setActiveTab && setActiveTab('Host')}
                    style={{
                        backgroundColor: 'var(--primary-orange)', color: 'white', border: 'none',
                        borderRadius: 'var(--border-radius-full)', padding: '8px 18px',
                        fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                        fontFamily: 'var(--font-family)', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-orange)'
                    }}>
                    Host
                </button>
            </div>

            {/* Social Cards List */}
            <div style={{ padding: '0 16px' }}>
                {filtered.length === 0 ? (
                    <div style={{
                        textAlign: 'center', padding: '48px 24px',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px'
                    }}>
                        <div style={{ fontSize: '2.5rem' }}>📭</div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>No tables found</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            {selectedDate ? 'No meets scheduled for this date.' : 'Try a different search.'}
                        </div>
                        {selectedDate && (
                            <button
                                onClick={() => setSelectedDate(null)}
                                style={{
                                    marginTop: '4px', padding: '8px 20px',
                                    backgroundColor: 'var(--primary-orange)', color: 'white',
                                    border: 'none', borderRadius: 'var(--border-radius-full)',
                                    fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                                    fontFamily: 'var(--font-family)'
                                }}
                            >
                                Show all dates
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {filtered.map((social, index) => {
                            // Check if we need a date separator (only in 'All' view)
                            const showSeparator = !selectedDate && (index === 0 || social.isoDate !== filtered[index - 1].isoDate)

                            // Find the pill for this date to get a nice label
                            const pillInfo = DATE_PILLS.find(p => p.isoDate === social.isoDate)
                            const dateLabel = pillInfo?.isSpecial ? 'Today' : (pillInfo ? `${pillInfo.label}, ${pillInfo.sub}` : social.date)

                            return (
                                <div key={social.id}>
                                    {showSeparator && (
                                        <div style={{
                                            padding: '24px 4px 8px', fontSize: '0.9rem',
                                            fontWeight: 800, color: 'var(--text-primary)',
                                            display: 'flex', alignItems: 'center', gap: '8px'
                                        }}>
                                            <span>{dateLabel}</span>
                                            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
                                        </div>
                                    )}
                                    <SocialCard
                                        {...social}
                                        currentSlots={meetParticipants?.[social.id]?.length ?? social.currentSlots}
                                        hostPhotoUrl={social.hostName === profile?.name ? profile?.photoUrl : (social.hostPhotoUrl || null)}
                                        hostAvatarColor={social.hostName === profile?.name ? profile?.avatarColor : (social.hostAvatarColor || 'var(--primary-orange)')}
                                        onClick={() => {
                                            if (setSelectedMeet) setSelectedMeet(social)
                                            if (setActiveTab) setActiveTab('MeetDetail')
                                        }}
                                    />
                                </div>
                            )
                        })}
                    </>
                )}
            </div>
        </div>
    )
}
