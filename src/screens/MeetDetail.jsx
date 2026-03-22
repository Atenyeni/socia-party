import { useState } from 'react'
import MeetChat from '../components/MeetChat'
import api from '../api'

const MOCK_REQUESTS = [
    { id: 'r1', name: 'Budi', initial: 'B', color: '#3A6BE0' },
    { id: 'r2', name: 'Sari', initial: 'S', color: '#2EAF72' },
]

const INITIAL_PARTICIPANTS = (meet) =>
    [...Array(Math.min(meet?.currentSlots ?? 1, 6))].map((_, i) => ({
        id: `p${i}`,
        name: ['Kevin', 'Amanda', 'Dito', 'Rina', 'Marco', 'Lyra'][i] || `Guest ${i + 1}`,
        initial: String.fromCharCode(65 + i),
        color: ['#FF6B00', '#3A6BE0', '#2EAF72', '#E040FB', '#FF4081', '#00BCD4'][i % 6],
        photoUrl: null
    }))

function Avatar({ initial, color, size = 38, photoUrl }) {
    return (
        <div style={{
            width: size, height: size, borderRadius: '50%',
            backgroundColor: photoUrl ? 'transparent' : color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: size * 0.38, fontWeight: 700, color: 'white',
            border: '2px solid var(--bg-card)', flexShrink: 0,
            overflow: 'hidden'
        }}>
            {photoUrl
                ? <img src={photoUrl} alt={initial} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : initial
            }
        </div>
    )
}

function formatRp(price) {
    if (!price) return 'Free'
    // If it's already a string like "300K", display as "Rp 300.000"
    if (typeof price === 'string' && price.toUpperCase().endsWith('K')) {
        const num = parseInt(price) * 1000
        return 'Rp ' + num.toLocaleString('id-ID')
    }
    return 'Rp ' + Number(price).toLocaleString('id-ID')
}

function formatDateStr(dateStr) {
    if (!dateStr || !dateStr.includes('T')) return dateStr;
    const d = new Date(dateStr);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

export default function MeetDetail({ meet, setActiveTab, profile, meetChats, setMeetChats, meetJoinStatuses, setMeetJoinStatuses, meetParticipants, setMeetParticipants, meetRequests, setMeetRequests, setMeets }) {
    if (!meet) return null

    const myColor = profile?.avatarColor || '#FF6B00'
    const myInitial = (profile?.name || 'Y').charAt(0).toUpperCase()
    const myPhotoUrl = profile?.photoUrl || null
    const myName = profile?.name || 'You'

    // Persistent join status
    const joinStatus = meetJoinStatuses?.[meet.id] ?? null
    const setJoinStatus = (status) => setMeetJoinStatuses(prev => ({ ...prev, [meet.id]: status }))

    // Persistent participants — seed with INITIAL_PARTICIPANTS on first open
    const participants = meetParticipants?.[meet.id] ?? INITIAL_PARTICIPANTS(meet)
    const setParticipants = (updater) => setMeetParticipants(prev => ({
        ...prev,
        [meet.id]: typeof updater === 'function' ? updater(prev?.[meet.id] ?? INITIAL_PARTICIPANTS(meet)) : updater
    }))

    // Persistent waitlist requests — seed with MOCK_REQUESTS on first open
    const requests = meetRequests?.[meet.id] ?? MOCK_REQUESTS
    const setRequests = (updater) => setMeetRequests(prev => ({
        ...prev,
        [meet.id]: typeof updater === 'function' ? updater(prev?.[meet.id] ?? MOCK_REQUESTS) : updater
    }))

    const [isHostView, setIsHostView] = useState(false)
    const [isCancelled, setIsCancelled] = useState(false)
    const [showCancelConfirm, setShowCancelConfirm] = useState(false)
    const [activePanel, setActivePanel] = useState('details')
    const [chatOpened, setChatOpened] = useState(false)

    const spotsLeft = meet.totalSlots - participants.length
    const fillPercent = Math.round((participants.length / meet.totalSlots) * 100)

    const allRequests = joinStatus === 'requested'
        ? [{ id: 'you', name: myName, initial: myInitial, color: myColor, photoUrl: myPhotoUrl }, ...requests]
        : requests

    const canChat = isHostView || joinStatus === 'requested' || joinStatus === 'joined'

    const handleJoin = () => { if (joinStatus === null) setJoinStatus('requested') }
    const handleCancelRequest = () => setJoinStatus(null)

    const handleApprove = (req) => {
        setParticipants(prev => [...prev, { ...req, id: `p_${req.id}` }])
        setRequests(prev => prev.filter(r => r.id !== req.id))
        if (req.id === 'you') setJoinStatus('joined')
    }
    const handleDecline = (req) => {
        setRequests(prev => prev.filter(r => r.id !== req.id))
        if (req.id === 'you') setJoinStatus(null)
    }
    const handleRemoveParticipant = (p) => {
        setParticipants(prev => prev.filter(x => x.id !== p.id))
        if (p.id === 'p_you') setJoinStatus(null)
    }
    const handleCancelMeet = async () => {
        try {
            await api.delete(`/meets/${meet.id}`)
            if (setMeets) {
                setMeets(prev => prev.filter(m => m.id !== meet.id))
            }
            setIsCancelled(true)
            setShowCancelConfirm(false)
        } catch (err) {
            console.error('Failed to cancel meet:', err)
            alert(err.message || 'Error cancelling meet')
            setShowCancelConfirm(false)
        }
    }

    // ── CANCELLED STATE ──
    if (isCancelled) {
        return (
            <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px', gap: '16px' }}>
                <div style={{ fontSize: '3.5rem' }}>❌</div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', textAlign: 'center' }}>Meet Cancelled</h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                    <strong style={{ color: 'var(--primary-orange)' }}>{meet.title}</strong> has been cancelled by the host. All participants have been notified.
                </p>
                <button
                    onClick={() => setActiveTab('SocialsHome')}
                    style={{
                        marginTop: '8px', padding: '13px 32px',
                        backgroundColor: 'var(--primary-orange)', color: 'white',
                        border: 'none', borderRadius: 'var(--border-radius-full)',
                        fontSize: '0.92rem', fontWeight: 700, cursor: 'pointer',
                        fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)'
                    }}
                >Back to Socials</button>
            </div>
        )
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '110px' }}>

            {/* ── CANCEL CONFIRM MODAL ── */}
            {showCancelConfirm && (
                <div style={{
                    position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)',
                    zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px'
                }}>
                    <div style={{
                        backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                        borderRadius: 'var(--border-radius-lg)', padding: '24px', width: '100%', maxWidth: '340px'
                    }}>
                        <div style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '12px' }}>⚠️</div>
                        <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)', textAlign: 'center', marginBottom: '8px' }}>
                            Cancel this meet?
                        </h3>
                        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '20px' }}>
                            All {participants.length} participants will be notified. This action cannot be undone.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button
                                onClick={() => setShowCancelConfirm(false)}
                                style={{
                                    flex: 1, padding: '12px',
                                    backgroundColor: 'transparent', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-md)', color: 'var(--text-secondary)',
                                    fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)'
                                }}
                            >Keep Meet</button>
                            <button
                                onClick={handleCancelMeet}
                                style={{
                                    flex: 1, padding: '12px',
                                    backgroundColor: '#ef4444', border: 'none',
                                    borderRadius: 'var(--border-radius-md)', color: 'white',
                                    fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)'
                                }}
                            >Yes, Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TOP BAR ── */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '16px 16px 12px',
                backgroundColor: 'var(--bg-base)', position: 'sticky', top: 0, zIndex: 10,
                borderBottom: '1px solid var(--border-color)'
            }}>
                <button
                    onClick={() => setActiveTab('SocialsHome')}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px', color: 'var(--text-primary)' }}
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', flex: 1 }}>{meet.title}</h2>
                <button
                    onClick={() => setIsHostView(v => !v)}
                    style={{
                        background: isHostView ? 'var(--primary-orange)' : 'none',
                        border: '1px solid ' + (isHostView ? 'var(--primary-orange)' : 'var(--border-color)'),
                        borderRadius: 'var(--border-radius-full)',
                        padding: '5px 12px', fontSize: '0.72rem', fontWeight: 700,
                        cursor: 'pointer', color: isHostView ? 'white' : 'var(--text-secondary)',
                        fontFamily: 'var(--font-family)', transition: 'all 0.2s ease'
                    }}
                >{isHostView ? '👑 Host' : 'Host View'}</button>
            </div>

            {/* ── DETAILS / CHAT TAB BAR ── */}
            <div style={{
                display: 'flex', backgroundColor: 'var(--bg-base)',
                borderBottom: '1px solid var(--border-color)',
                position: 'sticky', top: '61px', zIndex: 9
            }}>
                {/* Details tab — always visible */}
                <button
                    onClick={() => setActivePanel('details')}
                    style={{
                        flex: 1, padding: '12px', background: 'none', border: 'none',
                        borderBottom: activePanel === 'details' ? '2.5px solid var(--primary-orange)' : '2.5px solid transparent',
                        color: activePanel === 'details' ? 'var(--primary-orange)' : 'var(--text-muted)',
                        fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer',
                        fontFamily: 'var(--font-family)', transition: 'all 0.15s ease'
                    }}
                >Details</button>

                {/* Chat tab — only visible if user can chat */}
                {canChat && (
                    <button
                        onClick={() => {
                            setActivePanel('chat')
                            setChatOpened(true)
                        }}
                        style={{
                            flex: 1, padding: '12px', background: 'none', border: 'none',
                            borderBottom: activePanel === 'chat' ? '2.5px solid var(--primary-orange)' : '2.5px solid transparent',
                            color: activePanel === 'chat' ? 'var(--primary-orange)' : 'var(--text-muted)',
                            fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer',
                            fontFamily: 'var(--font-family)', transition: 'all 0.15s ease',
                            position: 'relative'
                        }}
                    >
                        Chat
                        {/* Unread dot */}
                        {!chatOpened && (
                            <span style={{
                                position: 'absolute', top: 8, right: 'calc(50% - 22px)',
                                width: 7, height: 7, borderRadius: '50%',
                                backgroundColor: 'var(--primary-orange)', display: 'inline-block'
                            }} />
                        )}
                    </button>
                )}
            </div>

            {/* ── CHAT PANEL ── */}
            {activePanel === 'chat' && canChat && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, height: 'calc(100vh - 130px)' }}>
                    <MeetChat
                        profile={profile}
                        meet={meet}
                        canChat={canChat}
                        joinStatus={joinStatus}
                        onRequestJoin={handleJoin}
                        messages={meetChats?.[meet.id]}
                        setMessages={(msgs) => setMeetChats(prev => ({ ...prev, [meet.id]: msgs }))}
                    />
                </div>
            )}

            {/* ── DETAILS PANEL ── */}
            {activePanel === 'details' && (<>
                <div style={{ padding: '20px 16px 0' }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        backgroundColor: spotsLeft <= 3 ? 'rgba(239,68,68,0.15)' : 'var(--primary-orange-dim)',
                        border: `1px solid ${spotsLeft <= 3 ? 'rgba(239,68,68,0.4)' : 'rgba(255,107,0,0.3)'}`,
                        borderRadius: 'var(--border-radius-full)', padding: '4px 12px', marginBottom: '14px'
                    }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: spotsLeft <= 3 ? '#ef4444' : 'var(--primary-orange)', display: 'inline-block' }} />
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: spotsLeft <= 3 ? '#ef4444' : 'var(--primary-orange)' }}>
                            {spotsLeft} spots left
                        </span>
                    </div>

                    <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2, marginBottom: '16px' }}>
                        {meet.title}
                    </h1>

                    {/* Host card */}
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                        borderRadius: 'var(--border-radius-md)', padding: '14px', marginBottom: '16px'
                    }}>
                        {/* Host avatar — if it's the current user's meet, show their photo */}
                        <Avatar
                            initial={meet.hostName.charAt(0).toUpperCase()}
                            color={meet.hostName === profile?.name ? myColor : 'var(--primary-orange)'}
                            photoUrl={meet.hostName === profile?.name ? myPhotoUrl : null}
                            size={44}
                        />
                        <div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Hosted by</div>
                            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{meet.hostName}</div>
                        </div>
                        <button style={{
                            marginLeft: 'auto',
                            backgroundColor: 'var(--primary-orange-dim)', color: 'var(--primary-orange)',
                            border: '1px solid rgba(255,107,0,0.3)', borderRadius: 'var(--border-radius-full)',
                            padding: '6px 14px', fontSize: '0.78rem', fontWeight: 700,
                            cursor: 'pointer', fontFamily: 'var(--font-family)'
                        }}>View Profile</button>
                    </div>
                </div>

                {/* Info cards */}
                <div style={{ display: 'flex', gap: '10px', padding: '0 16px 16px' }}>
                    {[
                        { icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>, label: 'Location', value: meet.location },
                        { icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>, label: 'Date & Time', value: `${formatDateStr(meet.date)} • ${meet.time}` }
                    ].map(item => (
                        <div key={item.label} style={{
                            flex: 1, backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                            borderRadius: 'var(--border-radius-md)', padding: '12px'
                        }}>
                            <div style={{ marginBottom: '6px' }}>{item.icon}</div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '3px', fontWeight: 600 }}>{item.label}</div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 600, lineHeight: 1.3 }}>{item.value}</div>
                        </div>
                    ))}
                </div>

                {/* ── WAITLIST (visible to all, controls only for host) ── */}
                {allRequests.length > 0 && (
                    <div style={{
                        margin: '0 16px 16px',
                        backgroundColor: 'var(--bg-card)',
                        border: `1px solid ${isHostView ? 'var(--primary-orange)' : 'var(--border-color)'}`,
                        borderRadius: 'var(--border-radius-md)', overflow: 'hidden'
                    }}>
                        <div style={{
                            backgroundColor: isHostView ? 'var(--primary-orange-dim)' : 'var(--bg-card-2)',
                            borderBottom: '1px solid var(--border-color)',
                            padding: '12px 16px',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>{isHostView ? '👑' : '⏳'}</span>
                                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: isHostView ? 'var(--primary-orange)' : 'var(--text-primary)' }}>Waitlist</span>
                            </div>
                            <div style={{
                                backgroundColor: isHostView ? 'var(--primary-orange)' : 'var(--bg-card-3)',
                                color: isHostView ? 'white' : 'var(--text-secondary)',
                                borderRadius: 'var(--border-radius-full)', padding: '2px 10px',
                                fontSize: '0.72rem', fontWeight: 700
                            }}>{allRequests.length} pending</div>
                        </div>
                        {allRequests.map(req => (
                            <div key={req.id} style={{
                                display: 'flex', alignItems: 'center', gap: '12px',
                                padding: '12px 16px', borderBottom: '1px solid var(--border-color)'
                            }}>
                                <Avatar initial={req.initial} color={req.color} photoUrl={req.photoUrl} size={36} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{req.name}</div>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Wants to join</div>
                                </div>
                                {isHostView ? (
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => handleDecline(req)} style={{ padding: '7px 14px', borderRadius: 'var(--border-radius-full)', border: '1px solid var(--border-color)', backgroundColor: 'transparent', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>Decline</button>
                                        <button onClick={() => handleApprove(req)} style={{ padding: '7px 14px', borderRadius: 'var(--border-radius-full)', border: 'none', backgroundColor: 'var(--primary-orange)', color: 'white', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)' }}>Approve</button>
                                    </div>
                                ) : (
                                    <div style={{
                                        display: 'flex', alignItems: 'center', gap: '5px',
                                        fontSize: '0.7rem', fontWeight: 700,
                                        color: 'var(--text-muted)',
                                        backgroundColor: 'var(--bg-card-3)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: 'var(--border-radius-full)', padding: '4px 10px'
                                    }}>
                                        <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: 'var(--text-muted)', display: 'inline-block' }} />
                                        Waiting
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* ── PARTICIPANTS ── */}
                <div style={{
                    margin: '0 16px 16px', backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', overflow: 'hidden'
                }}>
                    <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                            Participants ({participants.length}/{meet.totalSlots})
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary-orange)', fontWeight: 600 }}>{spotsLeft} open slots</span>
                    </div>

                    {/* Progress bar */}
                    <div style={{ padding: '12px 16px 0' }}>
                        <div style={{ height: 6, backgroundColor: 'var(--bg-card-3)', borderRadius: 99, marginBottom: '14px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${fillPercent}%`, background: 'linear-gradient(90deg, var(--primary-orange), #ff9900)', borderRadius: 99, transition: 'width 0.5s ease' }} />
                        </div>
                    </div>

                    {/* Participant list — in host view show rows with Remove; in user view show avatars */}
                    {isHostView ? (
                        <div>
                            {participants.map(p => (
                                <div key={p.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '12px',
                                    padding: '10px 16px', borderBottom: '1px solid var(--border-color)'
                                }}>
                                    <Avatar initial={p.initial} color={p.color} photoUrl={p.photoUrl} size={34} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{p.name}</div>
                                    </div>
                                    <button
                                        onClick={() => handleRemoveParticipant(p)}
                                        style={{
                                            padding: '5px 12px', borderRadius: 'var(--border-radius-full)',
                                            border: '1px solid rgba(239,68,68,0.4)',
                                            backgroundColor: 'rgba(239,68,68,0.08)',
                                            color: '#ef4444', fontSize: '0.72rem', fontWeight: 700,
                                            cursor: 'pointer', fontFamily: 'var(--font-family)'
                                        }}
                                    >Remove</button>
                                </div>
                            ))}
                            {participants.length === 0 && (
                                <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No participants yet</div>
                            )}
                        </div>
                    ) : (
                        <div style={{ padding: '12px 16px 14px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                            {participants.slice(0, 8).map(p => (
                                <div key={p.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', width: '52px' }}>
                                    <Avatar initial={p.initial} color={p.color} photoUrl={p.photoUrl} size={42} />
                                    <span style={{ fontSize: '0.62rem', color: 'var(--text-secondary)', fontWeight: 600, textAlign: 'center', width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {p.name?.split(' ')[0] || p.initial}
                                    </span>
                                </div>
                            ))}
                            {participants.length > 8 && (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', width: '52px' }}>
                                    <div style={{ width: 42, height: 42, borderRadius: '50%', backgroundColor: 'var(--bg-card-3)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, border: '2px solid var(--bg-card)' }}>+{participants.length - 8}</div>
                                    <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>more</span>
                                </div>
                            )}
                            {[...Array(Math.min(spotsLeft, Math.max(0, 4 - participants.length)))].map((_, i) => (
                                <div key={`e${i}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', width: '52px' }}>
                                    <div style={{ width: 42, height: 42, borderRadius: '50%', border: '2px dashed var(--border-bright)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>+</div>
                                    <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>Open</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Requested banner (user view) */}
                {joinStatus === 'requested' && !isHostView && (
                    <div style={{
                        margin: '0 16px 16px',
                        backgroundColor: 'rgba(255,107,0,0.06)',
                        border: '1px solid rgba(255,107,0,0.3)',
                        borderRadius: 'var(--border-radius-md)', padding: '14px 16px',
                        display: 'flex', alignItems: 'center', gap: '12px'
                    }}>
                        <Avatar initial={myInitial} color={myColor} photoUrl={myPhotoUrl} size={36} />
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--primary-orange)' }}>Request Sent!</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Waiting for {meet.hostName} to approve your request</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary-orange)', backgroundColor: 'var(--primary-orange-dim)', border: '1px solid rgba(255,107,0,0.3)', borderRadius: 'var(--border-radius-full)', padding: '4px 10px' }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--primary-orange)', display: 'inline-block' }} />
                            Pending
                        </div>
                    </div>
                )}

                {/* Price */}
                {meet.price && (
                    <div style={{
                        margin: '0 16px 16px', backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)',
                        padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                    }}>
                        <div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '3px' }}>Price per person</div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-orange)' }}>{formatRp(meet.price)}</div>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textAlign: 'right' }}>Includes entry &<br />social table access</div>
                    </div>
                )}

                {/* ── HOST: Cancel Meet Button ── */}
                {isHostView && (
                    <div style={{ margin: '0 16px 16px' }}>
                        <button
                            onClick={() => setShowCancelConfirm(true)}
                            style={{
                                width: '100%', padding: '13px',
                                backgroundColor: 'rgba(239,68,68,0.1)',
                                border: '1px solid rgba(239,68,68,0.4)',
                                borderRadius: 'var(--border-radius-md)',
                                color: '#ef4444', fontSize: '0.9rem', fontWeight: 700,
                                cursor: 'pointer', fontFamily: 'var(--font-family)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                            }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                            Cancel This Meet
                        </button>
                    </div>
                )}

                {activePanel === 'details' && (
                    <div style={{
                        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                        width: '100%', maxWidth: '414px',
                        backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border-color)',
                        padding: '16px', zIndex: 100, display: 'flex', gap: '12px', alignItems: 'center',
                        boxShadow: '0 -8px 24px rgba(0,0,0,0.4)'
                    }}>
                        <div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{formatRp(meet.price)}</div>
                        </div>

                        {joinStatus === null && !isHostView && (
                            <button
                                onClick={handleJoin}
                                disabled={spotsLeft === 0}
                                style={{
                                    flex: 1, padding: '14px',
                                    backgroundColor: spotsLeft === 0 ? 'var(--bg-card-3)' : 'var(--primary-orange)',
                                    color: spotsLeft === 0 ? 'var(--text-muted)' : 'white',
                                    border: 'none', borderRadius: 'var(--border-radius-md)',
                                    fontSize: '0.95rem', fontWeight: 800,
                                    cursor: spotsLeft === 0 ? 'not-allowed' : 'pointer',
                                    fontFamily: 'var(--font-family)',
                                    boxShadow: spotsLeft === 0 ? 'none' : 'var(--shadow-orange)'
                                }}
                            >{spotsLeft === 0 ? 'Table Full' : '🎉 Join This Meet'}</button>
                        )}

                        {joinStatus === 'requested' && !isHostView && (
                            <div style={{ flex: 1, display: 'flex', gap: '8px' }}>
                                <div style={{
                                    flex: 1, padding: '14px',
                                    backgroundColor: 'var(--primary-orange-dim)',
                                    border: '1px solid rgba(255,107,0,0.3)',
                                    borderRadius: 'var(--border-radius-md)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                }}>
                                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--primary-orange)', display: 'inline-block' }} />
                                    <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--primary-orange)' }}>Request Pending</span>
                                </div>
                                <button onClick={handleCancelRequest} style={{ padding: '14px 16px', backgroundColor: 'transparent', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>Cancel</button>
                            </div>
                        )}

                        {joinStatus === 'joined' && !isHostView && (
                            <div style={{ flex: 1, padding: '14px', backgroundColor: 'rgba(46,175,114,0.15)', border: '1px solid rgba(46,175,114,0.4)', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '1rem' }}>✅</span>
                                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#2EAF72' }}>You're in!</span>
                            </div>
                        )}

                        {isHostView && (
                            <div style={{ flex: 1, padding: '14px', backgroundColor: 'var(--primary-orange-dim)', border: '1px solid rgba(255,107,0,0.3)', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--primary-orange)' }}>👑 You are the host</span>
                            </div>
                        )}
                    </div>
                )}
            </>)}
        </div>
    )
}
