import { useState, useMemo } from 'react'

export default function Events({ setActiveTab, setSelectedEvent, events = [] }) {
    const [selectedDate, setSelectedDate] = useState(null)
    const [search, setSearch] = useState('')
    const [pressedId, setPressedId] = useState(null)

    const DATE_PILLS = useMemo(() => {
        const pills = [{ label: 'Today', sub: '', isoDate: 'today', isSpecial: true }]
        const today = new Date('2026-03-06') // Mock current date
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
                hasEvents: events?.some(e => e.isoDate === iso) || false
            })
        }
        return pills
    }, [events])

    const filtered = useMemo(() => {
        let result = events || []

        if (selectedDate === 'today') {
            result = result.filter(e => e.isoDate === '2026-03-06')
        } else if (selectedDate) {
            result = result.filter(e => e.isoDate === selectedDate)
        }

        if (search.trim()) {
            const q = search.toLowerCase()
            result = result.filter(e =>
                e.title.toLowerCase().includes(q) ||
                e.location.toLowerCase().includes(q)
            )
        }

        return result.sort((a, b) => new Date(a.isoDate || 0) - new Date(b.isoDate || 0))
    }, [events, search, selectedDate])

    const openEvent = (event) => {
        setSelectedEvent(event)
        setActiveTab('EventDetails')
    }

    const minPrice = (event) => {
        const prices = [...(event.tickets || []), ...(event.tables || [])]
            .filter(t => t.price)
            .map(t => parseInt(t.price))
        return prices.length ? Math.min(...prices) : null
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '90px' }}>

            {/* ── Header ── */}
            <div style={{ padding: '20px 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>Events</h1>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Discover events near you</p>
                </div>
                <button
                    onClick={() => setActiveTab('HostEvent')}
                    style={{
                        padding: '7px 14px', backgroundColor: 'var(--primary-orange)', border: 'none',
                        borderRadius: 'var(--border-radius-full)', color: 'white',
                        fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                        fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)',
                        flexShrink: 0, marginTop: '4px'
                    }}
                >
                    + Host Event
                </button>
            </div>

            {/* ── Search ── */}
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
                        placeholder="Search events..."
                        style={{
                            width: '100%', padding: '10px 12px 10px 36px', fontSize: '0.85rem',
                            borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border-color)', color: 'var(--text-primary)',
                            fontFamily: 'var(--font-family)', boxSizing: 'border-box'
                        }}
                    />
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
                                        {pill.sub.split(' ')[1]}
                                    </span>
                                )}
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
                            Showing events for: <strong style={{ color: 'var(--primary-orange)' }}>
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

            {/* ── Section count ── */}
            {filtered.length > 0 && (
                <div style={{ padding: '0 16px 12px', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {filtered.length} event{filtered.length !== 1 ? 's' : ''}
                </div>
            )}

            {/* ── Poster Feed ── */}
            <div style={{
                padding: '0 16px',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px'
            }}>
                {filtered.map((event, idx) => {
                    const price = minPrice(event)
                    const isPressed = pressedId === event.id
                    return (
                        <div
                            key={event.id}
                            onClick={() => openEvent(event)}
                            onMouseDown={() => setPressedId(event.id)}
                            onMouseUp={() => setPressedId(null)}
                            onMouseLeave={() => setPressedId(null)}
                            onTouchStart={() => setPressedId(event.id)}
                            onTouchEnd={() => setPressedId(null)}
                            style={{
                                borderRadius: 'var(--border-radius-md)',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                position: 'relative',
                                aspectRatio: '3 / 4',
                                backgroundColor: '#111',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                transform: isPressed ? 'scale(0.96)' : 'scale(1)',
                                transition: 'transform 0.12s ease',
                                border: '1px solid var(--border-color)',
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                        >
                            {/* Poster image */}
                            {event.imageUrl ? (
                                <img
                                    src={event.imageUrl}
                                    alt={event.title}
                                    style={{
                                        position: 'absolute', inset: 0,
                                        width: '100%', height: '100%',
                                        objectFit: 'cover', objectPosition: 'center',
                                        display: 'block'
                                    }}
                                />
                            ) : (
                                <div style={{
                                    position: 'absolute', inset: 0,
                                    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '2.5rem'
                                }}>🎪</div>
                            )}

                            {/* Bottom gradient overlay */}
                            <div style={{
                                position: 'absolute', inset: 0,
                                background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0.05) 70%, transparent 100%)'
                            }} />

                            {/* Top badges row */}
                            <div style={{
                                position: 'absolute', top: 8, left: 8, right: 8,
                                display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start'
                            }}>
                            </div>

                            {/* Bottom info overlay */}
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px' }}>
                                {/* Date & time */}
                                <div style={{
                                    fontSize: '0.65rem', color: 'var(--primary-orange)',
                                    fontWeight: 700, marginBottom: '4px',
                                    display: 'flex', alignItems: 'center', gap: 4
                                }}>
                                    <span>📅</span> {event.date?.split(',')[0]}
                                    {event.time && <><span style={{ opacity: 0.5 }}>•</span><span>{event.time}</span></>}
                                </div>

                                {/* Title */}
                                <div style={{
                                    fontSize: '0.95rem', fontWeight: 800, color: 'white',
                                    lineHeight: 1.2, marginBottom: '6px',
                                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                                }}>
                                    {event.title}
                                </div>

                                {/* Location & price */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    <div style={{
                                        fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)',
                                        display: 'flex', alignItems: 'center', gap: 4
                                    }}>
                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                                        </svg>
                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {event.location}
                                        </span>
                                    </div>
                                    {price && (
                                        <div style={{
                                            color: 'var(--primary-orange)',
                                            fontSize: '0.75rem', fontWeight: 700,
                                            whiteSpace: 'nowrap', marginTop: '2px'
                                        }}>
                                            Rp {price.toLocaleString('id-ID')}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* ── Empty state ── */}
            {filtered.length === 0 && (
                <div style={{
                    textAlign: 'center', color: 'var(--text-muted)', padding: '60px 24px',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12
                }}>
                    <div style={{ fontSize: '3rem' }}>🎪</div>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>No events found</div>
                    <div style={{ fontSize: '0.85rem' }}>Try a different search or category</div>
                </div>
            )}
        </div>
    )
}
