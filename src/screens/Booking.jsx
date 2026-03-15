import { useState } from 'react'

export default function Booking({ setActiveTab, event, setMyEventBookings, setEventBookings, profile }) {
    const [selected, setSelected] = useState(null) // { type: 'ticket'|'table', index }
    const [qty, setQty] = useState(1)
    const [showConfirm, setShowConfirm] = useState(false)
    const [prName, setPrName] = useState('')

    if (!event) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: 12, backgroundColor: 'var(--bg-base)' }}>
                <div style={{ fontSize: '2.5rem' }}>🎟️</div>
                <div style={{ color: 'var(--text-primary)', fontWeight: 700 }}>No event selected</div>
                <button onClick={() => setActiveTab('Events')} style={{ padding: '8px 20px', backgroundColor: 'var(--primary-orange)', border: 'none', borderRadius: 'var(--border-radius-full)', color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>Browse Events</button>
            </div>
        )
    }

    const tickets = event.tickets || []
    const tables = event.tables || []

    const selectedItem = selected
        ? (selected.type === 'ticket' ? tickets[selected.index] : tables[selected.index])
        : null

    const unitPrice = selectedItem?.price ? parseInt(selectedItem.price) : 0
    const total = unitPrice * qty
    const isTable = selected?.type === 'table'

    const handleBook = () => {
        if (setMyEventBookings) {
            setMyEventBookings((prev) => {
                if (!prev.includes(event.id)) {
                    return [...prev, event.id];
                }
                return prev;
            });
        }
        if (setEventBookings) {
            setEventBookings((prev) => {
                const newBooking = {
                    id: Date.now().toString(),
                    userName: profile?.name || 'Guest',
                    itemName: selectedItem?.name,
                    prName: prName || null
                };
                return {
                    ...prev,
                    [event.id]: [...(prev[event.id] || []), newBooking]
                }
            });
        }
        setShowConfirm(true)
    }

    if (showConfirm) {
        return (
            <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 24px', gap: '20px' }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', backgroundColor: 'rgba(0,200,83,0.15)', border: '2px solid #00C853', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>✅</div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>Booking Confirmed!</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                        Your order for <strong style={{ color: 'var(--primary-orange)' }}>{selectedItem?.name}</strong> at <strong style={{ color: 'var(--primary-orange)' }}>{event.title}</strong> has been received.
                    </div>
                </div>
                <div style={{ width: '100%', padding: '16px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Event</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.82rem' }}>{event.title}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Ticket / Table</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.82rem' }}>{selectedItem?.name}</span>
                    </div>
                    {!isTable && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Quantity</span>
                            <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.82rem' }}>{qty}x</span>
                        </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 800 }}>Total</span>
                        <span style={{ color: 'var(--primary-orange)', fontWeight: 800, fontSize: '1rem' }}>Rp {total.toLocaleString('id-ID')}</span>
                    </div>
                </div>
                <button
                    onClick={() => setActiveTab('Events')}
                    style={{
                        width: '100%', padding: '14px', backgroundColor: 'var(--primary-orange)', border: 'none',
                        borderRadius: 'var(--border-radius-full)', color: 'white',
                        fontSize: '0.95rem', fontWeight: 800, cursor: 'pointer',
                        fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)'
                    }}
                >
                    Back to Events
                </button>
            </div>
        )
    }

    const cardStyle = (isActive) => ({
        padding: '14px 16px',
        borderRadius: 'var(--border-radius-md)',
        border: isActive ? '2px solid var(--primary-orange)' : '1px solid var(--border-color)',
        backgroundColor: isActive ? 'rgba(255,107,0,0.06)' : 'var(--bg-card)',
        marginBottom: '10px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        boxShadow: isActive ? '0 0 0 4px rgba(255,107,0,0.08)' : 'none'
    })

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '110px' }}>
            {/* Header with event poster */}
            <div style={{ height: 160, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${event.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,10,10,0.95) 0%, rgba(0,0,0,0.4) 100%)' }} />
                <button
                    onClick={() => setActiveTab('EventDetails')}
                    style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: 36, height: 36, cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
                <div style={{ position: 'absolute', bottom: 14, left: 16, right: 16 }}>
                    <div style={{ fontSize: '1rem', fontWeight: 800, color: 'white' }}>{event.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)', marginTop: '2px' }}>{event.location} • {event.date}</div>
                </div>
            </div>

            <div style={{ padding: '20px 16px' }}>

                {/* Ticket Pricing Section */}
                {tickets.length > 0 && (
                    <>
                        <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px' }}>🎟️ Select a Ticket</div>
                        {tickets.map((t, i) => {
                            const isActive = selected?.type === 'ticket' && selected?.index === i
                            return (
                                <div key={i} onClick={() => { setSelected({ type: 'ticket', index: i }); setQty(1) }} style={cardStyle(isActive)}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.92rem' }}>{t.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Entry ticket</div>
                                        </div>
                                        <div style={{ fontWeight: 800, color: 'var(--primary-orange)', fontSize: '1rem' }}>
                                            {t.price ? `Rp ${parseInt(t.price).toLocaleString('id-ID')}` : 'Free'}
                                        </div>
                                    </div>
                                    {isActive && !isTable && (
                                        <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>QTY</span>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <button type="button" onClick={(e) => { e.stopPropagation(); setQty(q => Math.max(1, q - 1)) }}
                                                    style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'var(--bg-card-2)', border: '1px solid var(--border-color)', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>-</button>
                                                <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', minWidth: 20, textAlign: 'center' }}>{qty}</span>
                                                <button type="button" onClick={(e) => { e.stopPropagation(); setQty(q => Math.min(10, q + 1)) }}
                                                    style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'var(--primary-orange)', border: 'none', cursor: 'pointer', color: 'white', fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </>
                )}

                {/* Table Section */}
                {tables.length > 0 && (
                    <>
                        <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px', marginTop: tickets.length > 0 ? '20px' : 0 }}>🪑 Reserve a Table</div>
                        {tables.map((t, i) => {
                            const isActive = selected?.type === 'table' && selected?.index === i
                            return (
                                <div key={i} onClick={() => { setSelected({ type: 'table', index: i }); setQty(1) }} style={cardStyle(isActive)}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.92rem' }}>{t.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Table booking</div>
                                        </div>
                                        <div style={{ fontWeight: 800, color: 'var(--primary-orange)', fontSize: '1rem' }}>
                                            {t.price ? `Rp ${parseInt(t.price).toLocaleString('id-ID')}` : 'On Request'}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </>
                )}

                {/* Table Layout Image */}
                {event.layoutUrl && (
                    <div style={{ marginTop: '24px' }}>
                        <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px' }}>🗺️ Table Layout</div>
                        <div style={{ borderRadius: 'var(--border-radius-lg)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                            <img src={event.layoutUrl} alt="Table Layout" style={{ width: '100%', height: 'auto', display: 'block' }} />
                        </div>
                    </div>
                )}

                {/* PR Information */}
                <div style={{ marginTop: '24px' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px' }}>🗣️ Public Relation (Optional)</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px' }}>Who invited you or told you about this event?</div>
                    <input
                        type="text"
                        placeholder="Enter PR name..."
                        value={prName}
                        onChange={(e) => setPrName(e.target.value)}
                        style={{
                            width: '100%', padding: '12px', fontSize: '0.9rem',
                            borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border-color)', color: 'var(--text-primary)',
                            fontFamily: 'var(--font-family)', boxSizing: 'border-box'
                        }}
                    />
                </div>

                {tickets.length === 0 && tables.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                        No tickets or tables set up for this event yet.
                    </div>
                )}
            </div>

            {/* Sticky Checkout Bar */}
            <div style={{
                position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                width: '100%', maxWidth: '414px',
                backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border-color)',
                padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                zIndex: 20, boxShadow: '0 -8px 24px rgba(0,0,0,0.3)'
            }}>
                <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>TOTAL PAYMENT</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: selected ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {selected ? `Rp ${total.toLocaleString('id-ID')}` : 'Select an option'}
                    </div>
                </div>
                <button
                    onClick={handleBook}
                    disabled={!selected}
                    style={{
                        padding: '13px 28px',
                        backgroundColor: selected ? 'var(--primary-orange)' : 'var(--bg-card-2)',
                        border: 'none', borderRadius: 'var(--border-radius-full)',
                        color: selected ? 'white' : 'var(--text-muted)',
                        fontSize: '0.95rem', fontWeight: 800,
                        cursor: selected ? 'pointer' : 'not-allowed',
                        fontFamily: 'var(--font-family)',
                        boxShadow: selected ? 'var(--shadow-orange)' : 'none',
                        transition: 'all 0.2s ease'
                    }}
                >
                    Book Now
                </button>
            </div>
        </div>
    )
}
