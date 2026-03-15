import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function HostMeet({ setActiveTab, setMeets, profile, communities }) {
    const { currentUser } = useAuth()

    // Default selected EO is 'personal'
    const [selectedEOPost, setSelectedEOPost] = useState('personal')
    const [title, setTitle] = useState('')
    const [location, setLocation] = useState('')
    const [date, setDate] = useState('') // YYYY-MM-DD from input[type="date"]
    const [time, setTime] = useState('') // HH:MM from input[type="time"]
    const [slots, setSlots] = useState('4')
    const [price, setPrice] = useState('')

    // User's available EOs
    const userEOs = communities?.filter(c =>
        currentUser?.role === 'EO' ||
        c.admins?.some(a => a.id === 'user_' + profile?.username || a.name === profile?.name || a.id === 'you')
    ) || []

    const handlePost = (e) => {
        e.preventDefault()

        // Format the date for display (e.g. "Sat, Mar 9")
        const [year, month, day] = date.split('-')
        const d = new Date(year, month - 1, day)
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        const displayDate = `${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}`

        // Format price
        let displayPrice = price
        if (price >= 1000) {
            displayPrice = (price / 1000) + 'K'
        }

        // Determine who the post is from
        let hostName = profile.name || currentUser?.name
        let eoName = null

        if (selectedEOPost !== 'personal') {
            const eoInfo = communities?.find(eo => eo.id === selectedEOPost)
            if (eoInfo) {
                hostName = eoInfo.name
                eoName = eoInfo.name
            }
        }

        const newMeet = {
            id: Date.now(),
            hostName,
            eo: eoName,
            hostPhotoUrl: profile.photoUrl || null,
            hostAvatarColor: profile.avatarColor || '#FF6B00',
            title,
            location,
            date: displayDate,
            time,
            currentSlots: 1,
            totalSlots: parseInt(slots),
            price: displayPrice,
            isoDate: date
        }

        setMeets(prev => [newMeet, ...prev])
        setActiveTab('Socials')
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
                    onClick={() => setActiveTab('Socials')}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px', color: 'var(--text-primary)' }}
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', flex: 1, textAlign: 'center', marginRight: '30px' }}>Post a Meet</h2>
            </div>

            {/* Form */}
            <form onSubmit={handlePost} style={{ padding: '24px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* Hero / Icon */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{
                        width: 64, height: 64, borderRadius: '50%',
                        backgroundColor: 'var(--primary-orange-dim)', border: '2px solid var(--primary-orange)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.8rem', boxShadow: '0 8px 16px rgba(255,107,0,0.2)', marginBottom: '16px'
                    }}>🎉</div>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>Host a Social Table</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '4px' }}>
                        Create a gathering and meet new friends around you.
                    </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    {/* Post As Dropdown (only for EOs) */}
                    {userEOs.length > 0 && (
                        <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>POST AS</label>
                            <select
                                value={selectedEOPost} onChange={e => setSelectedEOPost(e.target.value)}
                                style={{
                                    width: '100%', padding: '14px', fontSize: '0.95rem',
                                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-md)', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-family)'
                                }}
                            >
                                <option value="personal">Myself ({currentUser?.name || profile.name})</option>
                                {userEOs.map(eo => (
                                    <option key={eo.id} value={eo.id}>{eo.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Title */}
                    <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>MEET TITLE</label>
                        <input
                            required value={title} onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. TGIF Drinks, Birthday Bash"
                            style={{
                                width: '100%', padding: '14px', fontSize: '0.95rem',
                                backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                borderRadius: 'var(--border-radius-md)', color: 'var(--text-primary)',
                                fontFamily: 'var(--font-family)', transition: 'border-color 0.2s'
                            }}
                        />
                    </div>

                    {/* Location */}
                    <div>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>VENUE / LOCATION</label>
                        <input
                            required value={location} onChange={e => setLocation(e.target.value)}
                            placeholder="Where are we meeting?"
                            style={{
                                width: '100%', padding: '14px', fontSize: '0.95rem',
                                backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                borderRadius: 'var(--border-radius-md)', color: 'var(--text-primary)',
                                fontFamily: 'var(--font-family)'
                            }}
                        />
                    </div>

                    {/* Date & Time Row */}
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>DATE</label>
                            <input
                                required type="date" value={date} onChange={e => setDate(e.target.value)}
                                style={{
                                    width: '100%', padding: '14px', fontSize: '0.95rem',
                                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-md)', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-family)', colorScheme: 'dark'
                                }}
                            />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>TIME</label>
                            <input
                                required type="time" value={time} onChange={e => setTime(e.target.value)}
                                style={{
                                    width: '100%', padding: '14px', fontSize: '0.95rem',
                                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-md)', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-family)', colorScheme: 'dark'
                                }}
                            />
                        </div>
                    </div>

                    {/* Slots & Price Row */}
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>SLOTS</label>
                            <select
                                value={slots} onChange={e => setSlots(e.target.value)}
                                style={{
                                    width: '100%', padding: '14px', fontSize: '0.95rem',
                                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-md)', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-family)'
                                }}
                            >
                                {[2, 3, 4, 5, 6, 8, 10, 12, 15, 20].map(n => <option key={n} value={n}>{n} people</option>)}
                            </select>
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>PRICE (RP)</label>
                            <input
                                required type="number" value={price} onChange={e => setPrice(e.target.value)}
                                placeholder="e.g. 150000"
                                style={{
                                    width: '100%', padding: '14px', fontSize: '0.95rem',
                                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-md)', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-family)'
                                }}
                            />
                        </div>
                    </div>

                </div>

                <div style={{ flex: 1 }} /> {/* Spacer */}

                <button
                    type="submit"
                    style={{
                        width: '100%', padding: '16px', marginTop: '20px',
                        backgroundColor: 'var(--primary-orange)', border: 'none',
                        borderRadius: 'var(--border-radius-full)', color: 'white',
                        fontSize: '1rem', fontWeight: 800, cursor: 'pointer',
                        fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)'
                    }}
                >
                    Post Meet 🚀
                </button>
            </form>
        </div>
    )
}
