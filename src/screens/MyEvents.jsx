import { useMemo, useState } from 'react'
import EventPosterCard from '../components/EventPosterCard'

export default function MyEvents({ setActiveTab, setSelectedEvent, events, profile, myEventBookings }) {
    const [pressedId, setPressedId] = useState(null)

    // Filter events to only those hosted by user or booked by user
    const myEvents = useMemo(() => {
        const list = events.filter(e => e.hostName === profile.name || myEventBookings.includes(e.id))
        // Sort closest to today first
        list.sort((a, b) => new Date(a.isoDate) - new Date(b.isoDate))
        return list
    }, [events, profile.name, myEventBookings])

    const openEvent = (event) => {
        if (setSelectedEvent) setSelectedEvent(event)
        if (setActiveTab) setActiveTab('EventDetails')
    }

    const minPrice = (event) => {
        const prices = [...(event.tickets || []), ...(event.tables || [])]
            .filter(t => t.price)
            .map(t => parseInt(t.price))
        return prices.length ? Math.min(...prices) : null
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '90px', display: 'flex', flexDirection: 'column' }}>

            {/* Top Bar */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '16px', backgroundColor: 'var(--bg-card)',
                borderBottom: '1px solid var(--border-color)',
                position: 'sticky', top: 0, zIndex: 10
            }}>
                <button
                    onClick={() => setActiveTab('Profile')}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px', color: 'var(--text-primary)' }}
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', flex: 1, textAlign: 'center', marginRight: '30px' }}>My Events</h2>
            </div>

            <div style={{ padding: '16px' }}>
                <div style={{ marginBottom: '16px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Events you have joined or organized.
                </div>

                {myEvents.length === 0 ? (
                    <div style={{
                        textAlign: 'center', padding: '48px 24px',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
                        backgroundColor: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)',
                        border: '1px solid var(--border-color)'
                    }}>
                        <div style={{ fontSize: '2.5rem' }}>🎟️</div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>No events found</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            You haven't joined or hosted any events yet.
                        </div>
                        <button
                            onClick={() => setActiveTab('Events')}
                            style={{
                                marginTop: '12px', padding: '8px 20px',
                                backgroundColor: 'var(--primary-orange)', color: 'white',
                                border: 'none', borderRadius: 'var(--border-radius-full)',
                                fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                                fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)'
                            }}
                        >
                            Browse Events
                        </button>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, 1fr)',
                        gap: '12px'
                    }}>
                        {myEvents.map((event) => {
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
                )}
            </div>
        </div>
    )
}
