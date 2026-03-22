import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api'

function formatRp(val) {
    const n = parseInt(String(val).replace(/\D/g, '')) || 0
    return n.toLocaleString('id-ID')
}

function PricingRow({ item, index, onChange, onRemove, placeholder }) {
    return (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
            <input
                value={item.name}
                onChange={e => onChange(index, 'name', e.target.value)}
                placeholder={placeholder || 'Name'}
                style={{
                    flex: 2, padding: '10px 12px', fontSize: '0.85rem',
                    backgroundColor: 'var(--bg-card-2)', border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-sm)', color: 'var(--text-primary)',
                    fontFamily: 'var(--font-family)'
                }}
            />
            <div style={{ flex: 1, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: '0.78rem', color: 'var(--text-muted)', pointerEvents: 'none' }}>Rp</span>
                <input
                    type="text"
                    inputMode="numeric"
                    value={item.price}
                    onChange={e => onChange(index, 'price', e.target.value.replace(/\D/g, ''))}
                    placeholder="0"
                    style={{
                        width: '100%', padding: '10px 10px 10px 30px', fontSize: '0.85rem',
                        backgroundColor: 'var(--bg-card-2)', border: '1px solid var(--border-color)',
                        borderRadius: 'var(--border-radius-sm)', color: 'var(--text-primary)',
                        fontFamily: 'var(--font-family)'
                    }}
                />
            </div>
            <button
                type="button"
                onClick={() => onRemove(index)}
                style={{
                    width: 32, height: 32, borderRadius: '50%', backgroundColor: 'rgba(248,113,113,0.15)',
                    border: '1px solid rgba(248,113,113,0.4)', color: '#f87171',
                    cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0
                }}
            >✕</button>
        </div>
    )
}

export default function HostEvent({ setActiveTab, setEvents, profile, communities }) {
    const { currentUser } = useAuth()

    // Redirect to Membership screen if not an EO or Login if not logged in
    useEffect(() => {
        if (!currentUser) {
            setActiveTab('Login')
        } else if (currentUser.role !== 'EO') {
            setActiveTab('EOMembership')
        }
    }, [currentUser, setActiveTab])

    // Default selected EO is 'personal'
    const [selectedEOPost, setSelectedEOPost] = useState('personal')
    const [title, setTitle] = useState('')
    const [location, setLocation] = useState('')
    const [date, setDate] = useState('')
    const [time, setTime] = useState('')
    const [instagram, setInstagram] = useState('')
    const [posterUrl, setPosterUrl] = useState(null)
    const [layoutUrl, setLayoutUrl] = useState(null)
    const [venues, setVenues] = useState([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const [tickets, setTickets] = useState([
        { name: 'Presale 1', price: '' },
        { name: 'Presale 2', price: '' },
    ])
    const [tables, setTables] = useState([
        { name: 'Table VIP', price: '' },
    ])

    const posterRef = useRef(null)
    const layoutRef = useRef(null)

    // User's available EOs
    const userEOs = communities?.filter(c =>
        currentUser?.role === 'EO' ||
        c.admins?.some(a => a.id === 'user_' + profile?.username || a.name === profile?.name || a.id === 'you')
    ) || []

    useEffect(() => {
        const fetchVenues = async () => {
            try {
                const response = await api.get('/venues')
                setVenues(response.data || [])
            } catch (err) {
                console.error("Failed to load venues", err)
            }
        }
        fetchVenues()
    }, [])

    const handleImageUpload = (e, setter) => {
        const file = e.target.files[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = ev => setter(ev.target.result)
        reader.readAsDataURL(file)
    }

    const handleTicketChange = (i, field, val) => {
        setTickets(prev => prev.map((t, idx) => idx === i ? { ...t, [field]: val } : t))
    }
    const handleTableChange = (i, field, val) => {
        setTables(prev => prev.map((t, idx) => idx === i ? { ...t, [field]: val } : t))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!title.trim()) {
            setError("Please enter an event title")
            return
        }

        setError('')
        setIsLoading(true)

        let isoDateTime = null
        if (date && time) {
            isoDateTime = new Date(`${date}T${time}:00`).toISOString()
        }

        const consolidatedTables = [
            ...tickets.filter(t => t.name).map(t => ({ name: t.name, price: parseInt(t.price) || 0, capacity: 1, type: 'TICKET' })),
            ...tables.filter(t => t.name).map(t => ({ name: t.name, price: parseInt(t.price) || 0, capacity: 8, type: 'TABLE' }))
        ]

        try {
            const { data: newEvent } = await api.post('/events', {
                title: title.trim(),
                date: isoDateTime || new Date().toISOString(),
                layoutImage: layoutUrl,
                posterUrl: posterUrl,
                instagramHandle: instagram,
                description: '',
                tables: consolidatedTables
            })

            // Refresh events in global state
            if (setEvents) {
                setEvents(prev => [newEvent, ...prev])
            }

            setActiveTab('Events')
        } catch (err) {
            console.error("Failed to create event:", err)
            const msg = err.message || 'Error creating event'
            if (msg.includes('EO') || msg.includes('membership') || msg.toLowerCase().includes('upgrade')) {
                setError('Kamu perlu upgrade ke EO membership (Rp 399.000/bln) untuk posting event.')
            } else {
                setError(msg)
            }
        } finally {
            setIsLoading(false)
        }
    }

    const inputStyle = {
        width: '100%', padding: '14px', fontSize: '0.95rem',
        backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
        borderRadius: 'var(--border-radius-md)', color: 'var(--text-primary)',
        fontFamily: 'var(--font-family)'
    }
    const labelStyle = { display: 'block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase' }

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '100px' }}>
            {/* Top Bar */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '16px',
                backgroundColor: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)',
                position: 'sticky', top: 0, zIndex: 10
            }}>
                <button onClick={() => setActiveTab('Events')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', flex: 1, textAlign: 'center', marginRight: '30px' }}>Post an Event</h2>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* ── Image Uploads ── */}
                <div style={{ display: 'flex', gap: '12px' }}>
                    {/* Poster */}
                    <div style={{ flex: 1 }}>
                        <label style={labelStyle}>Event Poster</label>
                        <div
                            onClick={() => posterRef.current.click()}
                            style={{
                                height: 120, borderRadius: 'var(--border-radius-md)',
                                border: '2px dashed var(--border-color)', cursor: 'pointer',
                                backgroundImage: posterUrl ? `url(${posterUrl})` : 'none',
                                backgroundSize: 'cover', backgroundPosition: 'center',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexDirection: 'column', gap: 6,
                                backgroundColor: posterUrl ? 'transparent' : 'var(--bg-card)',
                                position: 'relative', overflow: 'hidden'
                            }}
                        >
                            {!posterUrl && <>
                                <span style={{ fontSize: '1.8rem' }}>🎨</span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Tap to upload</span>
                            </>}
                            {posterUrl && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.5)', padding: '4px', textAlign: 'center', fontSize: '0.68rem', color: 'white', fontWeight: 600 }}>Change</div>}
                        </div>
                        <input ref={posterRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleImageUpload(e, setPosterUrl)} />
                    </div>
                    {/* Layout */}
                    <div style={{ flex: 1 }}>
                        <label style={labelStyle}>Table Layout</label>
                        <div
                            onClick={() => layoutRef.current.click()}
                            style={{
                                height: 120, borderRadius: 'var(--border-radius-md)',
                                border: '2px dashed var(--border-color)', cursor: 'pointer',
                                backgroundImage: layoutUrl ? `url(${layoutUrl})` : 'none',
                                backgroundSize: 'cover', backgroundPosition: 'center',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexDirection: 'column', gap: 6,
                                backgroundColor: layoutUrl ? 'transparent' : 'var(--bg-card)',
                                position: 'relative', overflow: 'hidden'
                            }}
                        >
                            {!layoutUrl && <>
                                <span style={{ fontSize: '1.8rem' }}>🗺️</span>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Tap to upload</span>
                            </>}
                            {layoutUrl && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.5)', padding: '4px', textAlign: 'center', fontSize: '0.68rem', color: 'white', fontWeight: 600 }}>Change</div>}
                        </div>
                        <input ref={layoutRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleImageUpload(e, setLayoutUrl)} />
                    </div>
                </div>

                {/* ── Basic Info ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--border-color)' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>Event Details</div>

                    {/* Post As Dropdown (only for EOs) */}
                    {userEOs.length > 0 && (
                        <div>
                            <label style={labelStyle}>Post As</label>
                            <select
                                value={selectedEOPost} onChange={e => setSelectedEOPost(e.target.value)}
                                style={inputStyle}
                            >
                                <option value="personal">Myself ({currentUser?.name || profile.name})</option>
                                {userEOs.map(eo => (
                                    <option key={eo.id} value={eo.id}>{eo.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label style={labelStyle}>Event Title</label>
                        <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Neon Nights at Colosseum" style={inputStyle} />
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={labelStyle}>Date</label>
                            <input required type="date" value={date} onChange={e => setDate(e.target.value)} style={{ ...inputStyle, colorScheme: 'dark' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={labelStyle}>Time</label>
                            <input required type="time" value={time} onChange={e => setTime(e.target.value)} style={{ ...inputStyle, colorScheme: 'dark' }} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={labelStyle}>Instagram</label>
                            <input value={instagram} onChange={e => setInstagram(e.target.value)} placeholder="@yourevent" style={inputStyle} />
                        </div>
                    </div>
                </div>

                {/* ── Ticket Pricing ── */}
                <div style={{ padding: '16px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>🎟️ Ticket Pricing</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Entry tickets, presales, etc.</div>
                        </div>
                        <button type="button" onClick={() => setTickets(prev => [...prev, { name: '', price: '' }])}
                            style={{ padding: '5px 12px', backgroundColor: 'var(--primary-orange-dim)', border: '1px solid var(--primary-orange)', color: 'var(--primary-orange)', borderRadius: 'var(--border-radius-full)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>
                            + Add
                        </button>
                    </div>
                    {tickets.map((t, i) => (
                        <PricingRow key={i} item={t} index={i} onChange={handleTicketChange} onRemove={i => setTickets(prev => prev.filter((_, idx) => idx !== i))} placeholder={`Presale ${i + 1}`} />
                    ))}
                    {tickets.length === 0 && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', padding: '8px' }}>No tickets added</div>}
                </div>

                {/* ── Table Pricing ── */}
                <div style={{ padding: '16px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>🪑 Table Pricing</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>VVIP, VIP, Regular tables, etc.</div>
                        </div>
                        <button type="button" onClick={() => setTables(prev => [...prev, { name: '', price: '' }])}
                            style={{ padding: '5px 12px', backgroundColor: 'var(--primary-orange-dim)', border: '1px solid var(--primary-orange)', color: 'var(--primary-orange)', borderRadius: 'var(--border-radius-full)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>
                            + Add
                        </button>
                    </div>
                    {tables.map((t, i) => (
                        <PricingRow key={i} item={t} index={i} onChange={handleTableChange} onRemove={i => setTables(prev => prev.filter((_, idx) => idx !== i))} placeholder={`Table ${i + 1}`} />
                    ))}
                    {tables.length === 0 && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', padding: '8px' }}>No tables added</div>}
                </div>

                {error && <div style={{ color: 'var(--error-text, #ff4444)', fontSize: '0.85rem', textAlign: 'center', marginTop: '10px' }}>{error}</div>}
                <button
                    type="submit"
                    disabled={isLoading}
                    style={{
                        width: '100%', padding: '16px', marginTop: '4px',
                        backgroundColor: 'var(--primary-orange)', border: 'none',
                        borderRadius: 'var(--border-radius-full)', color: 'white',
                        fontSize: '1rem', fontWeight: 800, cursor: isLoading ? 'not-allowed' : 'pointer',
                        fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)',
                        opacity: isLoading ? 0.7 : 1
                    }}
                >
                    {isLoading ? 'Publishing...' : 'Publish Event 🚀'}
                </button>
            </form>
        </div>
    )
}
