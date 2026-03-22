import { useState, useRef } from 'react'

export default function EventDetails({ setActiveTab, event, profile, eventBookings }) {
    if (!event) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: 12, backgroundColor: 'var(--bg-base)' }}>
                <div style={{ fontSize: '2.5rem' }}>🎪</div>
                <div style={{ color: 'var(--text-primary)', fontWeight: 700 }}>No event selected</div>
                <button onClick={() => setActiveTab('Events')} style={{ padding: '8px 20px', backgroundColor: 'var(--primary-orange)', border: 'none', borderRadius: 'var(--border-radius-full)', color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>Browse Events</button>
            </div>
        )
    }

    const minTicketPrice = event.tickets?.length
        ? Math.min(...event.tickets.filter(t => t.price).map(t => parseInt(t.price)))
        : null

    // Build slides array: poster is always first, layout only if it exists
    const slides = [
        { type: 'poster', url: event.layoutImage || event.venue?.imageUrl || 'https://images.unsplash.com/photo-1549923746-c502d488b3ea', label: 'Poster' },
        ...(event.layoutImage ? [{ type: 'layout', url: event.layoutImage, label: 'Table Layout' }] : [])
    ]
    const [slideIndex, setSlideIndex] = useState(0)
    const touchStartX = useRef(null)

    const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
    const onTouchEnd = (e) => {
        if (touchStartX.current === null) return
        const diff = touchStartX.current - e.changedTouches[0].clientX
        if (Math.abs(diff) > 40) setSlideIndex(diff > 0 ? Math.min(slideIndex + 1, slides.length - 1) : Math.max(slideIndex - 1, 0))
        touchStartX.current = null
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '100px' }}>

            {/* Back button floating */}
            <div style={{ position: 'sticky', top: 0, zIndex: 20, padding: '12px 16px', display: 'flex', alignItems: 'center', background: 'linear-gradient(to bottom, rgba(10,10,10,0.8) 0%, transparent 100%)' }}>
                <button onClick={() => setActiveTab('Events')} style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: 36, height: 36, cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
            </div>

            {/* ── Swipeable Image Carousel ── */}
            <div style={{ marginTop: '-52px', height: 320, position: 'relative', overflow: 'hidden' }}
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
            >
                {/* Slides strip */}
                <div style={{
                    display: 'flex',
                    width: `${slides.length * 100}%`,
                    height: '100%',
                    transform: `translateX(-${(slideIndex / slides.length) * 100}%)`,
                    transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)'
                }}>
                    {slides.map((slide, i) => (
                        <div key={i} style={{ width: `${100 / slides.length}%`, height: '100%', position: 'relative', flexShrink: 0 }}>
                            <div style={{
                                position: 'absolute', inset: 0,
                                backgroundImage: `url(${slide.url})`,
                                backgroundSize: slide.type === 'layout' ? 'contain' : 'cover',
                                backgroundPosition: 'center',
                                backgroundRepeat: 'no-repeat',
                                backgroundColor: slide.type === 'layout' ? '#111' : 'transparent'
                            }} />
                            {slide.type === 'poster' && (
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,10,10,0.95) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)' }} />
                            )}
                            {/* Slide label badge */}
                            <div style={{
                                position: 'absolute', top: 52, right: 12,
                                backgroundColor: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.15)',
                                borderRadius: 'var(--border-radius-full)', padding: '3px 10px',
                                fontSize: '0.68rem', fontWeight: 700, color: 'white',
                                backdropFilter: 'blur(4px)'
                            }}>{slide.label}</div>
                        </div>
                    ))}
                </div>

                {/* Text overlay only on poster slide */}
                <div style={{ position: 'absolute', bottom: 16, left: 16, right: 16, opacity: slideIndex === 0 ? 1 : 0, transition: 'opacity 0.25s ease', pointerEvents: 'none' }}>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', lineHeight: 1.2, marginBottom: '6px' }}>{event.title}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)' }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                        {event.venue?.name || 'Venue TBA'}
                    </div>
                </div>

                {/* Dot indicators + swipe hint */}
                {slides.length > 1 && (
                    <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                        {slideIndex === 0 && (
                            <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.55)', fontWeight: 600, letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 4 }}>
                                <span>‹</span> swipe for table layout <span>›</span>
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: '6px' }}>
                            {slides.map((_, i) => (
                                <button key={i} onClick={() => setSlideIndex(i)} style={{
                                    width: slideIndex === i ? 20 : 6, height: 6,
                                    borderRadius: 'var(--border-radius-full)',
                                    backgroundColor: slideIndex === i ? 'var(--primary-orange)' : 'rgba(255,255,255,0.4)',
                                    border: 'none', cursor: 'pointer', padding: 0,
                                    transition: 'all 0.2s ease'
                                }} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Arrow buttons if multiple slides */}
                {slides.length > 1 && slideIndex < slides.length - 1 && (
                    <button onClick={() => setSlideIndex(s => Math.min(s + 1, slides.length - 1))} style={{
                        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                        background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', color: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
                    }}>›</button>
                )}
                {slides.length > 1 && slideIndex > 0 && (
                    <button onClick={() => setSlideIndex(s => Math.max(s - 1, 0))} style={{
                        position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
                        background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', color: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
                    }}>‹</button>
                )}
            </div>

            {/* Info Pills */}
            <div style={{ padding: '0 16px', display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                <div style={{ padding: '6px 14px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-full)', fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                    📅 {new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
                <div style={{ padding: '6px 14px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-full)', fontSize: '0.78rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                    🕐 {new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </div>
                {event.instagram && (
                    <div style={{ padding: '6px 14px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-full)', fontSize: '0.78rem', color: 'var(--primary-orange)', fontWeight: 600 }}>
                        📸 {event.instagram}
                    </div>
                )}
            </div>

            {/* Hosted by - Currently disabling because event.hostName isn't explicitly returned from backend API unless we include the eo relationship. Let's gracefully hide if null */}
            {event.eo && (() => {
                const hostName = event.eo?.name || 'Organizer';
                const isHost = profile && hostName === profile.name;
                const avatarBg = isHost && profile.avatarColor ? `linear-gradient(135deg, ${profile.avatarColor}, #ff9900)` : 'var(--primary-orange)';
                const photo = isHost ? profile.photoUrl : null;
                const initial = isHost && profile.avatarInitial ? profile.avatarInitial : hostName.charAt(0).toUpperCase();

                return (
                    <div style={{ margin: '12px 16px 0', padding: '12px 16px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: photo ? 'transparent' : avatarBg, border: photo ? 'none' : '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', color: 'white', flexShrink: 0 }}>
                            {photo ? (
                                <img src={photo} alt={event.hostName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                initial
                            )}
                        </div>
                        <div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>ORGANIZED BY</div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{hostName}</div>
                        </div>
                    </div>
                )
            })()}

            {/* Pricing Preview */}
            {(event.tickets?.length > 0 || event.tables?.length > 0) && (
                <div style={{ margin: '12px 16px 0', padding: '16px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-lg)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '12px' }}>Pricing Overview</div>

                    {event.tickets?.length > 0 && (
                        <>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase' }}>🎟️ Tickets</div>
                            {event.tickets.map((t, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                                    <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 600 }}>{t.name}</div>
                                    <div style={{ fontSize: '0.88rem', color: 'var(--primary-orange)', fontWeight: 700 }}>
                                        {t.price ? `Rp ${parseInt(t.price).toLocaleString('id-ID')}` : 'Free'}
                                    </div>
                                </div>
                            ))}
                        </>
                    )}

                    {event.tables?.length > 0 && (
                        <>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', marginTop: event.tickets?.length > 0 ? '12px' : 0, textTransform: 'uppercase' }}>🪑 Tables</div>
                            {event.tables.map((t, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                                    <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 600 }}>{t.name}</div>
                                    <div style={{ fontSize: '0.88rem', color: 'var(--primary-orange)', fontWeight: 700 }}>
                                        {t.price ? `Rp ${parseInt(t.price).toLocaleString('id-ID')}` : 'On Request'}
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                </div>
            )}

            {/* Attendees / PR List for Host only */}
            {profile && event.hostName === profile.name && (
                <div style={{ margin: '12px 16px 0', padding: '16px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-lg)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>👥 Attendees & PR Report</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, backgroundColor: 'var(--bg-base)', padding: '4px 8px', borderRadius: 'var(--border-radius-full)' }}>Host View</span>
                    </div>

                    {eventBookings?.[event.id]?.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {eventBookings[event.id].map((booking, idx) => (
                                <div key={booking.id || idx} style={{ padding: '10px 12px', backgroundColor: 'var(--bg-base)', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{booking.userName}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ticket: <span style={{ color: 'var(--primary-orange)' }}>{booking.itemName}</span></div>
                                        </div>
                                        {booking.prName && (
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)' }}>PR BY</div>
                                                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#00C853' }}>{booking.prName}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 12px', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-md)' }}>
                            No bookings yet. Have your PRs start inviting people!
                        </div>
                    )}
                </div>
            )}



            {/* Sticky Bottom CTA */}
            <div style={{
                position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                width: '100%', maxWidth: '414px',
                backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border-color)',
                padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                zIndex: 20, boxShadow: '0 -8px 24px rgba(0,0,0,0.3)'
            }}>
                <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>STARTING FROM</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary-orange)' }}>
                        {minTicketPrice ? `Rp ${minTicketPrice.toLocaleString('id-ID')}` : 'See options →'}
                    </div>
                </div>
                <button
                    onClick={() => setActiveTab('Booking')}
                    style={{
                        padding: '13px 28px', backgroundColor: 'var(--primary-orange)', border: 'none',
                        borderRadius: 'var(--border-radius-full)', color: 'white',
                        fontSize: '0.95rem', fontWeight: 800, cursor: 'pointer',
                        fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)'
                    }}
                >
                    Book Now
                </button>
            </div>
        </div>
    )
}
