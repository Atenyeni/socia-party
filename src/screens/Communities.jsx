import { useState, useRef } from 'react'

const EO_DATA = [
    {
        id: 'sinsuela',
        name: 'Sinsuela',
        category: 'Nightlife & Club',
        logo: null, // will use gradient fallback
        logoGradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        logoText: 'SN',
        logoAccent: '#c9a84c',
        members: 2841,
        events: 47,
        bio: 'Jakarta\'s premier nightlife collective. We curate unforgettable experiences every weekend.',
        tags: ['Club Night', 'DJ Events', 'VIP Tables'],
        admins: [
            { id: 'a1', name: 'Reza Malik', initial: 'R', color: '#c9a84c' },
            { id: 'a2', name: 'Nadia Putri', initial: 'N', color: '#e040fb' },
            { id: 'a3', name: 'Kevin Tan', initial: 'K', color: '#3A6BE0' },
        ],
        memberList: [
            { id: 'm1', name: 'Andi', initial: 'A', color: '#FF6B00' },
            { id: 'm2', name: 'Desi', initial: 'D', color: '#2EAF72' },
            { id: 'm3', name: 'Farhan', initial: 'F', color: '#3A6BE0' },
            { id: 'm4', name: 'Gita', initial: 'G', color: '#e040fb' },
            { id: 'm5', name: 'Hendra', initial: 'H', color: '#FF4081' },
            { id: 'm6', name: 'Irma', initial: 'I', color: '#00BCD4' },
            { id: 'm7', name: 'Joko', initial: 'J', color: '#FF6B00' },
            { id: 'm8', name: 'Kartika', initial: 'K', color: '#2EAF72' },
        ],
        activities: [
            { id: 'act1', title: 'SATURDAY NIGHT FEVER', time: '22:00', date: 'Sat, Mar 8', location: 'Colosseum Club Jakarta', category: 'SINSUELA', joining: 87, waitlist: 12, status: 'open' },
            { id: 'act2', title: 'MIDNIGHT SESSIONS VOL. 9', time: '23:00', date: 'Sat, Mar 15', location: 'Dragonfly Jakarta', category: 'SINSUELA', joining: 112, waitlist: 34, status: 'open' },
            { id: 'act3', title: 'NYE COUNTDOWN 2024', time: '21:00', date: 'Tue, Dec 31', location: 'Alila SCBD', category: 'SINSUELA', joining: 342, waitlist: 0, status: 'past' },
        ]
    },
    {
        id: 'afterglow',
        name: 'Afterglow',
        category: 'Rooftop & Social',
        logo: null,
        logoGradient: 'linear-gradient(135deg, #f77f00 0%, #d62828 50%, #7b2d8b 100%)',
        logoText: 'AG',
        logoAccent: '#f77f00',
        members: 1420,
        events: 28,
        bio: 'Sunset parties, rooftop gatherings, and good vibes only. Follow us for weekly events.',
        tags: ['Rooftop', 'Social', 'Sunset Party'],
        admins: [
            { id: 'a1', name: 'Sinta Dewi', initial: 'S', color: '#f77f00' },
            { id: 'a2', name: 'Bram Lee', initial: 'B', color: '#d62828' },
        ],
        memberList: [
            { id: 'm1', name: 'Lia', initial: 'L', color: '#f77f00' },
            { id: 'm2', name: 'Marco', initial: 'M', color: '#3A6BE0' },
            { id: 'm3', name: 'Novi', initial: 'N', color: '#2EAF72' },
            { id: 'm4', name: 'Omar', initial: 'O', color: '#e040fb' },
            { id: 'm5', name: 'Putri', initial: 'P', color: '#FF4081' },
            { id: 'm6', name: 'Rafi', initial: 'R', color: '#c9a84c' },
        ],
        activities: [
            { id: 'act1', title: 'ROOFTOP SUNDOWN', time: '17:00', date: 'Sun, Mar 9', location: 'Altitude Sky Bar', category: 'AFTERGLOW', joining: 54, waitlist: 7, status: 'open' },
            { id: 'act2', title: 'GOLDEN HOUR SOCIAL', time: '16:00', date: 'Sun, Feb 23', location: 'Sky Garden Bali', category: 'AFTERGLOW', joining: 98, waitlist: 0, status: 'past' },
        ]
    },
    {
        id: 'moonrise',
        name: 'Moonrise Collective',
        category: 'Underground & Techno',
        logo: null,
        logoGradient: 'linear-gradient(135deg, #0d1b2a 0%, #1b2a4a 50%, #223a6e 100%)',
        logoText: 'MC',
        logoAccent: '#a8dadc',
        members: 986,
        events: 19,
        bio: 'Deep underground sounds and artistic underground culture. For the heads, by the heads.',
        tags: ['Techno', 'Underground', 'Art'],
        admins: [
            { id: 'a1', name: 'Zaki Noor', initial: 'Z', color: '#a8dadc' },
            { id: 'a2', name: 'Ayu Sari', initial: 'A', color: '#3A6BE0' },
            { id: 'a3', name: 'Danu W', initial: 'D', color: '#7b2d8b' },
        ],
        memberList: [
            { id: 'm1', name: 'Erik', initial: 'E', color: '#a8dadc' },
            { id: 'm2', name: 'Fina', initial: 'F', color: '#3A6BE0' },
            { id: 'm3', name: 'Gara', initial: 'G', color: '#2EAF72' },
            { id: 'm4', name: 'Hana', initial: 'H', color: '#7b2d8b' },
        ],
        activities: [
            { id: 'act1', title: 'SUBTERRANEAN VOL.4', time: '23:30', date: 'Fri, Mar 14', location: 'Stadium Jakarta', category: 'MOONRISE', joining: 201, waitlist: 55, status: 'open' },
        ]
    },
    {
        id: 'voltage',
        name: 'Voltage Pro',
        category: 'EDM & Rave',
        logo: null,
        logoGradient: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a3e 50%, #0066ff 100%)',
        logoText: 'VP',
        logoAccent: '#00e5ff',
        members: 3210,
        events: 63,
        bio: 'Indonesia\'s biggest EDM event collective. We bring world-class DJs to your city.',
        tags: ['EDM', 'Festival', 'Rave'],
        admins: [
            { id: 'a1', name: 'Dion Praja', initial: 'D', color: '#00e5ff' },
            { id: 'a2', name: 'Cleo Star', initial: 'C', color: '#0066ff' },
        ],
        memberList: [
            { id: 'm1', name: 'Aldo', initial: 'A', color: '#00e5ff' },
            { id: 'm2', name: 'Bella', initial: 'B', color: '#FF6B00' },
            { id: 'm3', name: 'Chiko', initial: 'C', color: '#2EAF72' },
            { id: 'm4', name: 'Dara', initial: 'D', color: '#e040fb' },
            { id: 'm5', name: 'Eko', initial: 'E', color: '#0066ff' },
            { id: 'm6', name: 'Feby', initial: 'F', color: '#c9a84c' },
        ],
        activities: [
            { id: 'act1', title: 'VOLTAGE FESTIVAL 2025', time: '18:00', date: 'Sat, Mar 22', location: 'Jakarta International Expo', category: 'VOLTAGE PRO', joining: 5200, waitlist: 0, status: 'open' },
            { id: 'act2', title: 'HARDSTYLE TAKEOVER', time: '22:00', date: 'Fri, Mar 7', location: 'Bengkel Jakarta', category: 'VOLTAGE PRO', joining: 340, waitlist: 89, status: 'open' },
        ]
    }
]

function EOLogo({ eo, size = 56 }) {
    if (eo.logoUrl) {
        return (
            <div style={{
                width: size, height: size, borderRadius: size * 0.22,
                overflow: 'hidden', flexShrink: 0,
                boxShadow: `0 0 16px rgba(0,0,0,0.2)`,
                border: `2px solid var(--border-color)`
            }}>
                <img src={eo.logoUrl} alt={eo.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
        )
    }

    return (
        <div style={{
            width: size, height: size, borderRadius: size * 0.22,
            background: eo.logoGradient,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: size * 0.3, fontWeight: 900, color: eo.logoAccent,
            border: `2px solid ${eo.logoAccent}33`, flexShrink: 0,
            fontFamily: 'var(--font-family)', letterSpacing: '-0.5px',
            boxShadow: `0 0 16px ${eo.logoAccent}22`
        }}>
            {eo.logoText}
        </div>
    )
}

export default function Communities({ setActiveTab, setSelectedEO, communities, setCommunities }) {
    const [search, setSearch] = useState('')
    const [showCreate, setShowCreate] = useState(false)
    const [newCommunityName, setNewCommunityName] = useState('')
    const [newCommunityBio, setNewCommunityBio] = useState('')
    const [logoUrl, setLogoUrl] = useState(null)
    const logoRef = useRef(null)

    const dataToUse = communities || EO_DATA

    const filtered = dataToUse.filter(eo =>
        eo.name.toLowerCase().includes(search.toLowerCase()) ||
        eo.category.toLowerCase().includes(search.toLowerCase())
    )

    const handleImageUpload = (e) => {
        const file = e.target.files[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = ev => setLogoUrl(ev.target.result)
        reader.readAsDataURL(file)
    }

    const handleCreateCommunity = (e) => {
        e.preventDefault()
        if (!newCommunityName.trim()) return

        const newCommunity = {
            id: 'community_' + Date.now(),
            name: newCommunityName,
            category: '',
            logo: null,
            logoUrl: logoUrl,
            logoGradient: 'linear-gradient(135deg, #FF6B00 0%, #FF4081 100%)',
            logoText: newCommunityName.substring(0, 2).toUpperCase(),
            logoAccent: '#fff',
            members: 1,
            events: 0,
            bio: newCommunityBio.trim() || 'A brand new community created by you.',
            tags: [],
            admins: [{ id: 'you', name: 'You', initial: 'Y', color: '#FF6B00' }],
            memberList: [],
            activities: []
        }

        setCommunities(prev => [newCommunity, ...prev])
        setShowCreate(false)
        setNewCommunityName('')
        setNewCommunityBio('')
        setLogoUrl(null)
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '100px' }}>
            {/* Header */}
            <div style={{ padding: '20px 16px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-primary)' }}>
                        Communities
                    </h1>
                    <button onClick={() => setShowCreate(!showCreate)} style={{
                        padding: '6px 14px', backgroundColor: 'var(--primary-orange)', border: 'none',
                        borderRadius: 'var(--border-radius-full)', color: 'white',
                        fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)', textTransform: 'uppercase'
                    }}>+ New</button>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Follow your favourite Event Organizers
                </p>

                {showCreate && (
                    <form onSubmit={handleCreateCommunity} style={{ marginBottom: '20px', padding: '16px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>Create New Community</div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '16px' }}>
                            <div
                                onClick={() => logoRef.current?.click()}
                                style={{
                                    width: 80, height: 80, borderRadius: 16,
                                    border: '2px dashed var(--border-color)', cursor: 'pointer',
                                    backgroundImage: logoUrl ? `url(${logoUrl})` : 'none',
                                    backgroundSize: 'cover', backgroundPosition: 'center',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    flexDirection: 'column', gap: 6,
                                    backgroundColor: logoUrl ? 'transparent' : 'var(--bg-base)',
                                    position: 'relative', overflow: 'hidden'
                                }}
                            >
                                {!logoUrl && <>
                                    <span style={{ fontSize: '1.4rem' }}>📷</span>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Avatar</span>
                                </>}
                                {logoUrl && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.5)', padding: '4px', textAlign: 'center', fontSize: '0.65rem', color: 'white', fontWeight: 600 }}>Change</div>}
                            </div>
                            <input ref={logoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                        </div>

                        <input
                            autoFocus
                            required
                            value={newCommunityName}
                            onChange={e => setNewCommunityName(e.target.value)}
                            placeholder="Community Name"
                            style={{
                                width: '100%', padding: '10px 14px', marginBottom: '14px',
                                backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-color)',
                                borderRadius: 'var(--border-radius-sm)', color: 'var(--text-primary)',
                                fontSize: '0.88rem', outline: 'none', fontFamily: 'var(--font-family)',
                                boxSizing: 'border-box'
                            }}
                        />
                        <textarea
                            value={newCommunityBio}
                            onChange={e => setNewCommunityBio(e.target.value)}
                            placeholder="Description (Optional)"
                            rows={3}
                            style={{
                                width: '100%', padding: '10px 14px', marginBottom: '16px',
                                backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-color)',
                                borderRadius: 'var(--border-radius-sm)', color: 'var(--text-primary)',
                                fontSize: '0.88rem', outline: 'none', fontFamily: 'var(--font-family)',
                                boxSizing: 'border-box', resize: 'vertical'
                            }}
                        />
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button type="submit" style={{
                                flex: 1, padding: '8px', backgroundColor: 'var(--primary-orange)', border: 'none',
                                borderRadius: 'var(--border-radius-full)', color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)'
                            }}>Create</button>
                            <button type="button" onClick={() => setShowCreate(false)} style={{
                                flex: 1, padding: '8px', backgroundColor: 'transparent', border: '1px solid var(--border-color)',
                                borderRadius: 'var(--border-radius-full)', color: 'var(--text-muted)', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)'
                            }}>Cancel</button>
                        </div>
                    </form>
                )}

                {/* Search */}
                <div style={{ position: 'relative', marginBottom: '20px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"
                        style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}>
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search communities..."
                        style={{
                            width: '100%', padding: '11px 14px 11px 40px',
                            backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                            borderRadius: 'var(--border-radius-full)', color: 'var(--text-primary)',
                            fontSize: '0.88rem', outline: 'none', fontFamily: 'var(--font-family)',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                {/* Section label */}
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
                    {filtered.length} EO Communities
                </div>
            </div>

            {/* EO Cards */}
            <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {filtered.map(eo => (
                    <div
                        key={eo.id}
                        onClick={() => { setSelectedEO(eo); setActiveTab('EODetail') }}
                        style={{
                            backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                            borderRadius: 'var(--border-radius-lg)', overflow: 'hidden', cursor: 'pointer',
                            transition: 'border-color 0.2s', position: 'relative'
                        }}
                    >
                        {/* Card body */}
                        <div style={{ padding: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <EOLogo eo={eo} size={48} />
                            </div>

                            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '2px' }}>{eo.name}</div>
                            {eo.category && <div style={{ fontSize: '0.72rem', color: eo.logoAccent, fontWeight: 600, marginBottom: '8px' }}>{eo.category}</div>}
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '12px' }}>{eo.bio}</div>

                            {/* Tags */}
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                {eo.tags.map(tag => (
                                    <span key={tag} style={{
                                        fontSize: '0.65rem', fontWeight: 700, padding: '3px 10px',
                                        backgroundColor: 'var(--bg-card-2)', border: '1px solid var(--border-color)',
                                        borderRadius: 'var(--border-radius-full)', color: 'var(--text-muted)'
                                    }}>{tag}</span>
                                ))}
                            </div>

                            {/* Stats row */}
                            <div style={{ display: 'flex', gap: '20px' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                        {eo.members.toLocaleString('id-ID')}
                                    </div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Members</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>{eo.events}</div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Events</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export { EO_DATA }
