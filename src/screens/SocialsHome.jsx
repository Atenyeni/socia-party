import SocialCard from '../components/SocialCard'
import { useState } from 'react'

const socialTables = [
    { id: 1, hostName: 'Ahan', title: 'Sop ahan', location: 'sop ikan ahan', date: 'Fri, Mar 6', time: '20:19', currentSlots: 1, totalSlots: 12, price: '300K' },
    { id: 2, hostName: 'Kevin', title: 'TGIF Drinks!', location: "Helen's Night Mart", date: 'Fri, Mar 8', time: '21:00', currentSlots: 5, totalSlots: 8, price: '200K' },
    { id: 3, hostName: 'Amanda', title: 'Birthday Celebration', location: 'Dragonfly', date: 'Sat, Mar 9', time: '23:00', currentSlots: 12, totalSlots: 15, price: '500K' },
]



export default function SocialsHome({ setActiveTab }) {
    const [showPostForm, setShowPostForm] = useState(false)
    const [meetTitle, setMeetTitle] = useState('')
    const [meetLocation, setMeetLocation] = useState('')
    const [meetDate, setMeetDate] = useState('')
    const [meetSlots, setMeetSlots] = useState('')
    const [meetPrice, setMeetPrice] = useState('')

    const handlePost = (e) => {
        e.preventDefault()
        setShowPostForm(false)
        setMeetTitle(''); setMeetLocation(''); setMeetDate(''); setMeetSlots(''); setMeetPrice('')
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '80px' }}>

            {/* ── POST A MEET SECTION ── */}
            <div style={{ padding: '20px 16px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div>
                        <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Post a Meet</h2>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Create a table & find people to hang with</p>
                    </div>
                    <button
                        onClick={() => setShowPostForm(v => !v)}
                        style={{
                            backgroundColor: showPostForm ? 'var(--bg-card-2)' : 'var(--primary-orange)',
                            color: 'white',
                            border: 'none',
                            borderRadius: 'var(--border-radius-full)',
                            padding: '8px 18px',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: 'var(--font-family)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: showPostForm ? 'none' : 'var(--shadow-orange)',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <span style={{ fontSize: '1rem' }}>{showPostForm ? '✕' : '+'}</span>
                        {showPostForm ? 'Cancel' : 'Host'}
                    </button>
                </div>

                {/* Post Meet Form */}
                {showPostForm && (
                    <form
                        onSubmit={handlePost}
                        style={{
                            backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 'var(--border-radius-lg)',
                            padding: '16px',
                            marginBottom: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px'
                        }}
                    >
                        <div>
                            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Meet Title *</label>
                            <input
                                required
                                value={meetTitle}
                                onChange={e => setMeetTitle(e.target.value)}
                                placeholder="e.g. Afterwork Drinks at Skye"
                                style={{
                                    width: '100%', padding: '10px 12px', fontSize: '0.85rem',
                                    borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-card-2)',
                                    border: '1px solid var(--border-color)', color: 'var(--text-primary)'
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Location *</label>
                            <input
                                required
                                value={meetLocation}
                                onChange={e => setMeetLocation(e.target.value)}
                                placeholder="Venue name or address"
                                style={{
                                    width: '100%', padding: '10px 12px', fontSize: '0.85rem',
                                    borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-card-2)',
                                    border: '1px solid var(--border-color)', color: 'var(--text-primary)'
                                }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Date & Time *</label>
                                <input
                                    required
                                    type="datetime-local"
                                    value={meetDate}
                                    onChange={e => setMeetDate(e.target.value)}
                                    style={{
                                        width: '100%', padding: '10px 12px', fontSize: '0.82rem',
                                        borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-card-2)',
                                        border: '1px solid var(--border-color)', color: 'var(--text-primary)'
                                    }}
                                />
                            </div>
                            <div style={{ width: '90px' }}>
                                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Max Slots</label>
                                <input
                                    type="number"
                                    min="2"
                                    value={meetSlots}
                                    onChange={e => setMeetSlots(e.target.value)}
                                    placeholder="12"
                                    style={{
                                        width: '100%', padding: '10px 12px', fontSize: '0.85rem',
                                        borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-card-2)',
                                        border: '1px solid var(--border-color)', color: 'var(--text-primary)'
                                    }}
                                />
                            </div>
                        </div>
                        <div>
                            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Price per person (optional)</label>
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Rp</span>
                                <input
                                    type="text"
                                    value={meetPrice}
                                    onChange={e => setMeetPrice(e.target.value)}
                                    placeholder="Free"
                                    style={{
                                        width: '100%', padding: '10px 12px 10px 38px', fontSize: '0.85rem',
                                        borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-card-2)',
                                        border: '1px solid var(--border-color)', color: 'var(--text-primary)'
                                    }}
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            style={{
                                width: '100%', padding: '13px',
                                backgroundColor: 'var(--primary-orange)', color: 'white', border: 'none',
                                borderRadius: 'var(--border-radius-md)', fontSize: '0.9rem', fontWeight: 700,
                                cursor: 'pointer', fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)',
                                marginTop: '4px'
                            }}
                        >
                            🎉 Post Meet
                        </button>
                    </form>
                )}
            </div>

            {/* Divider */}
            <div style={{ height: '1px', backgroundColor: 'var(--border-color)', margin: '4px 16px 20px' }} />

            {/* ── SOCIALS SECTION ── */}
            <div style={{ padding: '0 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div>
                        <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Open Tables</h2>
                        <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Join a social meet near you</p>
                    </div>
                    <button
                        onClick={() => setActiveTab('Socials')}
                        style={{
                            background: 'none', border: '1px solid var(--border-color)',
                            color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600,
                            padding: '6px 14px', borderRadius: 'var(--border-radius-full)',
                            cursor: 'pointer', fontFamily: 'var(--font-family)'
                        }}
                    >
                        View All
                    </button>
                </div>

                <div
                    style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '4px' }}
                    className="hide-scrollbar"
                >
                    {socialTables.map(social => (
                        <div key={social.id} style={{ minWidth: '280px', flexShrink: 0 }}>
                            <SocialCard {...social} />
                        </div>
                    ))}
                </div>
            </div>



        </div>
    )
}
