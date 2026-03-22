import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api'

// Merge real meets + events (filtered by EO) with EO's seed activities as fallback
function buildActivities(eo, meets = [], events = []) {
    const eoName = eo.name.toLowerCase()
    const eoId = eo.ownerId || eo.id

    const realMeets = meets
        .filter(m => m.hostId === eoId || m.hostName?.toLowerCase().includes(eoName))
        .map(m => ({
            id: `meet_${m.id}`,
            type: 'meet',
            title: m.title?.toUpperCase() || 'MEET',
            time: m.time || '20:00',
            date: m.date ? new Date(m.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '',
            location: m.location || '',
            category: 'MEET',
            joining: m.currentSlots || 0,
            waitlist: 0,
            status: 'open',
            isoDate: m.isoDate
        }))

    const realEvents = events
        .filter(e => e.eoId === eoId || e.eo?.name?.toLowerCase().includes(eoName))
        .map(e => {
            const dateObj = new Date(e.date)
            return {
                id: `event_${e.id}`,
                type: 'event',
                title: e.title?.toUpperCase() || 'EVENT',
                time: isNaN(dateObj) ? e.time || '21:00' : dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                date: isNaN(dateObj) ? e.date || '' : dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
                location: e.venue?.name || e.location || '',
                category: 'EVENT',
                joining: e.attendees || 0,
                waitlist: 0,
                status: 'open',
                isoDate: e.date
            }
        })

    const combined = [...realMeets, ...realEvents]
    const seedActivities = (eo.activities || []).map(act => ({
        ...act,
        type: act.title?.toLowerCase().includes('meet') ? 'meet' : 'event'
    }))

    return [...combined, ...seedActivities]
}

function EOLogo({ eo, size = 56 }) {
    const imageUrl = eo.imageUrl || eo.logoUrl;
    if (imageUrl) {
        return (
            <div style={{ width: size, height: size, borderRadius: size * 0.22, overflow: 'hidden', flexShrink: 0, border: '2px solid var(--border-color)' }}>
                <img src={imageUrl} alt={eo.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
        )
    }

    const initials = eo.logoText || (eo.name ? eo.name.substring(0, 2).toUpperCase() : 'EO');
    const accentColor = eo.logoAccent || '#FF6B00';
    return (
        <div style={{
            width: size, height: size, borderRadius: size * 0.22,
            background: eo.logoGradient || 'linear-gradient(135deg, #FF6B00 0%, #b83200 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: size * 0.3, fontWeight: 900, color: accentColor,
            border: `2px solid ${accentColor}44`, flexShrink: 0,
            fontFamily: 'var(--font-family)', letterSpacing: '-0.5px',
            boxShadow: `0 0 20px ${accentColor}33`
        }}>
            {initials}
        </div>
    )
}

function MemberAvatar({ person, size = 44, showShield = false }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', width: size + 16 }}>
            <div style={{ position: 'relative' }}>
                <div style={{ width: size, height: size, borderRadius: '50%', backgroundColor: person.photoUrl ? 'transparent' : (person.avatarColor || person.color || '#FF6B00'), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.38, fontWeight: 700, color: 'white', overflow: 'hidden', border: '2px solid var(--border-color)' }}>
                    {person.photoUrl
                        ? <img src={person.photoUrl} alt={person.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : (person.initial || (person.name?.charAt(0) || '?').toUpperCase())
                    }
                </div>
                {showShield && (
                    <div style={{ position: 'absolute', bottom: -2, right: -2, width: 18, height: 18, borderRadius: '50%', backgroundColor: '#FF6B00', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--bg-card)', fontSize: '9px' }}>🛡️</div>
                )}
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 600, textAlign: 'center', lineHeight: 1.2, maxWidth: size + 12, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{person.name}</span>
        </div>
    )
}

export default function EODetail({ eo, setActiveTab, meets, events, setSelectedMeet, setSelectedEvent, eoJoinStatuses, setEoJoinStatuses, eoRequests, setEoRequests, profile, setSelectedEO, setCommunities }) {
    const { currentUser } = useAuth()
    const [activeTab, setTab] = useState('members')
    const [search, setSearch] = useState('')
    const [memberFilter, setMemberFilter] = useState('all')
    const [activityFilter, setActivityFilter] = useState('open')
    const [isAdminView, setIsAdminView] = useState(false)
    const [requestsData, setRequestsData] = useState([]) // actual pending requests from backend
    const [membersData, setMembersData] = useState([]) // actual members from backend
    const bannerRef = useRef(null)

    const isMyCommunity = eo.ownerId === currentUser?.id || eo.admins?.some(a => a.id === 'user_' + profile?.username || a.name === profile?.name || a.id === 'you')

    const handleBannerUpload = (e) => {
        const file = e.target.files[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = ev => {
            const newBannerUrl = ev.target.result
            setSelectedEO(prev => ({ ...prev, bannerUrl: newBannerUrl }))
            if (setCommunities) setCommunities(prev => prev.map(c => c.id === eo.id ? { ...c, bannerUrl: newBannerUrl } : c))
        }
        reader.readAsDataURL(file)
    }

    // Join status from parent state (persisted)
    const joinStatus = eoJoinStatuses?.[eo.id] ?? null
    const setJoinStatus = (status) => setEoJoinStatuses(prev => ({ ...prev, [eo.id]: status }))

    // Requests from parent state (persisted)
    const requests = eoRequests?.[eo.id] ?? []
    const setRequests = (updater) => setEoRequests(prev => ({
        ...prev, [eo.id]: typeof updater === 'function' ? updater(prev?.[eo.id] ?? []) : updater
    }))

    // Build real activities
    const allActivities = buildActivities(eo, meets, events)
    const openActivities = allActivities.filter(a => a.status === 'open')
    const pastActivities = allActivities.filter(a => a.status === 'past')
    const shownActivities = activityFilter === 'open' ? openActivities : pastActivities

    const memberList = eo.members?.filter ? eo.members.filter(m => m.status === 'MEMBER').map(m => m.user || m) : (eo.memberList || [])
    const filteredMembers = memberList.filter(m => m.name?.toLowerCase().includes(search.toLowerCase()))

    const myName = profile?.name || currentUser?.name || 'You'
    const myColor = profile?.avatarColor || '#FF6B00'
    const myPhotoUrl = profile?.photoUrl || null

    const handleRequestJoin = async () => {
        try {
            await api.post(`/communities/${eo.id}/join`)
            setJoinStatus('requested')
            setRequests(prev => [...prev, { id: currentUser?.id || 'you', name: myName, color: myColor, photoUrl: myPhotoUrl }])
        } catch (err) {
            if (err.status === 400 && err.data?.status) {
                setJoinStatus(err.data.status === 'MEMBER' ? 'member' : 'requested')
            }
        }
    }
    const handleCancelRequest = () => {
        setJoinStatus(null)
        setRequests(prev => prev.filter(r => r.id !== (currentUser?.id || 'you')))
    }
    const handleApprove = async (req) => {
        try {
            await api.put(`/communities/${eo.id}/members/${req.id}/approve`)
            setRequests(prev => prev.filter(r => r.id !== req.id))
            if (req.id === (currentUser?.id || 'you')) setJoinStatus('member')
        } catch { setRequests(prev => prev.filter(r => r.id !== req.id)) }
    }
    const handleDecline = async (req) => {
        try {
            await api.put(`/communities/${eo.id}/members/${req.id}/reject`)
            setRequests(prev => prev.filter(r => r.id !== req.id))
            if (req.id === (currentUser?.id || 'you')) setJoinStatus(null)
        } catch { setRequests(prev => prev.filter(r => r.id !== req.id)) }
    }
    const handleLeave = () => setJoinStatus(null)

    const handleActivityClick = (act) => {
        if (!act.type) return
        if (act.type === 'meet') {
            const realMeetId = act.id?.replace('meet_', '')
            const fullMeet = meets.find(m => m.id?.toString() === realMeetId)
            if (fullMeet) { setSelectedMeet(fullMeet); setActiveTab('MeetDetail') }
        } else if (act.type === 'event') {
            const realEventId = act.id?.replace('event_', '')
            const fullEvent = events.find(e => e.id?.toString() === realEventId)
            if (fullEvent) { setSelectedEvent(fullEvent); setActiveTab('EventDetails') }
        }
    }

    const accentColor = eo.logoAccent || '#FF6B00';
    const memberCount = eo.memberCount ?? (memberList.length + (joinStatus === 'member' ? 1 : 0));

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>

            {/* ── HERO ── */}
            <div style={{ position: 'relative' }}>
                <div
                    onClick={() => { if (isMyCommunity) bannerRef.current?.click() }}
                    style={{
                        height: 140,
                        background: eo.bannerUrl ? `url(${eo.bannerUrl}) center/cover` : eo.logoGradient,
                        cursor: isMyCommunity ? 'pointer' : 'default',
                        position: 'relative',
                        zIndex: 1
                    }}
                >
                    {isMyCommunity && (
                        <div style={{
                            position: 'absolute', bottom: 8, right: 8,
                            backgroundColor: 'rgba(0,0,0,0.5)', padding: '4px 8px',
                            borderRadius: '4px', fontSize: '0.65rem', color: 'white',
                            fontWeight: 700, backdropFilter: 'blur(4px)'
                        }}>
                            📷 Edit Background
                        </div>
                    )}
                </div>
                <input ref={bannerRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleBannerUpload} />

                {/* Back + Admin toggle */}
                <div style={{ position: 'absolute', top: 16, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', zIndex: 3 }}>
                    <button onClick={() => setActiveTab('Communities')} style={{
                        background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%',
                        width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', backdropFilter: 'blur(8px)'
                    }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                        </svg>
                    </button>
                    {/* Admin toggle — only show if there are pending requests */}
                    {requests.length > 0 && (
                        <button onClick={() => setIsAdminView(v => !v)} style={{
                            background: isAdminView ? 'var(--primary-orange)' : 'rgba(0,0,0,0.5)',
                            border: 'none', borderRadius: 'var(--border-radius-full)',
                            padding: '6px 14px', color: 'white', fontSize: '0.72rem', fontWeight: 700,
                            cursor: 'pointer', backdropFilter: 'blur(8px)'
                        }}>
                            🛡️ Admin {requests.length > 0 ? `· ${requests.length}` : ''}
                        </button>
                    )}
                </div>

                {/* Logo + CTA */}
                <div style={{ padding: '0 20px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -32, position: 'relative', zIndex: 3 }}>
                    <EOLogo eo={eo} size={72} />
                    {joinStatus === 'member' ? (
                        <button onClick={handleLeave} style={{ padding: '9px 18px', marginBottom: 4, backgroundColor: 'rgba(239,68,68,0.12)', border: '1.5px solid rgba(239,68,68,0.4)', borderRadius: 'var(--border-radius-full)', color: '#ef4444', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>✓ Member · Leave</button>
                    ) : joinStatus === 'requested' ? (
                        <button onClick={handleCancelRequest} style={{ padding: '9px 18px', marginBottom: 4, backgroundColor: 'rgba(255,107,0,0.1)', border: '1.5px solid rgba(255,107,0,0.4)', borderRadius: 'var(--border-radius-full)', color: 'var(--primary-orange)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>⏳ Pending · Cancel</button>
                    ) : (
                        <button onClick={handleRequestJoin} style={{ padding: '9px 22px', marginBottom: 4, backgroundColor: 'var(--primary-orange)', border: 'none', borderRadius: 'var(--border-radius-full)', color: 'white', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)' }}>Request to Join</button>
                    )}
                </div>

                {/* Info */}
                <div style={{ padding: '12px 20px 0', position: 'relative', zIndex: 2 }}>
                    <div style={{ fontWeight: 900, fontSize: '1.3rem', color: 'var(--text-primary)' }}>{eo.name}</div>
                    {(eo.category || eo.ownerName) && <div style={{ fontSize: '0.75rem', color: accentColor, fontWeight: 700, marginBottom: '6px' }}>{eo.category || `by ${eo.ownerName}`}</div>}

                    {joinStatus && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: 'var(--border-radius-full)', marginBottom: '6px', backgroundColor: joinStatus === 'member' ? 'rgba(46,175,114,0.15)' : 'rgba(255,107,0,0.12)', border: `1px solid ${joinStatus === 'member' ? 'rgba(46,175,114,0.4)' : 'rgba(255,107,0,0.4)'}`, fontSize: '0.7rem', fontWeight: 700, color: joinStatus === 'member' ? '#2EAF72' : 'var(--primary-orange)' }}>
                            {joinStatus === 'member' ? '✓ Member' : '⏳ Waiting for approval'}
                        </div>
                    )}

                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '12px' }}>{eo.description || eo.bio || ''}</div>
                    <div style={{ display: 'flex', gap: '24px', marginBottom: '16px' }}>
                        <div>
                            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{memberCount.toLocaleString('id-ID')}</div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Members</div>
                        </div>
                    </div>
                </div>

                {/* Tab bar */}
                <div style={{
                    display: 'flex', borderBottom: '1px solid var(--border-color)',
                    position: 'sticky', top: 0, backgroundColor: 'var(--bg-base)', zIndex: 10
                }}>
                    {[{ key: 'members', icon: '👥', label: 'Members' }, { key: 'activities', icon: '📅', label: 'Activities' }].map(tab => (
                        <button key={tab.key} onClick={() => setTab(tab.key)} style={{ flex: 1, padding: '13px 8px', background: 'none', border: 'none', borderBottom: activeTab === tab.key ? `2.5px solid ${accentColor}` : '2.5px solid transparent', color: activeTab === tab.key ? accentColor : 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)', transition: 'all 0.15s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>{tab.icon} {tab.label}</button>
                    ))}
                </div>
            </div>

            {/* ── MEMBERS TAB ── */}
            {activeTab === 'members' && (
                <div style={{ flex: 1, paddingBottom: 100 }}>

                    {/* Admin: Pending Requests panel */}
                    {isAdminView && requests.length > 0 && (
                        <div style={{ margin: '16px 20px 0', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: 'var(--border-radius-md)', overflow: 'hidden' }}>
                            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontWeight: 800, fontSize: '0.85rem', color: 'var(--primary-orange)' }}>
                                🛡️ Pending Requests ({requests.length})
                            </div>
                            {requests.map(req => (
                                <div key={req.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '12px',
                                    padding: '10px 16px', borderBottom: '1px solid var(--border-color)'
                                }}>
                                    <MemberAvatar person={req} size={36} />
                                    <div style={{ flex: 1, fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{req.name}</div>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        <button onClick={() => handleApprove(req)} style={{
                                            padding: '5px 12px', borderRadius: 'var(--border-radius-full)',
                                            backgroundColor: 'rgba(46,175,114,0.15)', border: '1px solid rgba(46,175,114,0.4)',
                                            color: '#2EAF72', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)'
                                        }}>Approve</button>
                                        <button onClick={() => handleDecline(req)} style={{
                                            padding: '5px 12px', borderRadius: 'var(--border-radius-full)',
                                            backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)',
                                            color: '#ef4444', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)'
                                        }}>Decline</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Admins */}
                    <div style={{ padding: '20px 20px 0' }}>
                        {(eo.admins || eo.owner) && (
                            <>
                                <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: '14px' }}>Admins</div>
                                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
                                    {(eo.admins || [eo.owner]).filter(Boolean).map(admin => (
                                        <MemberAvatar key={admin.id} person={admin} size={52} showShield />
                                    ))}
                                </div>
                                <div style={{ height: 1, backgroundColor: 'var(--border-color)', marginBottom: '20px' }} />
                            </>
                        )}
                    </div>

                    {/* Members section */}
                    <div style={{ padding: '0 20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--text-primary)' }}>Members</div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                            {[{ key: 'all', label: `All · ${memberCount.toLocaleString('id-ID')}` }].map(f => (
                                <button key={f.key} onClick={() => setMemberFilter(f.key)} style={{ padding: '6px 14px', borderRadius: 'var(--border-radius-full)', backgroundColor: memberFilter === f.key ? accentColor : 'var(--bg-card)', border: memberFilter === f.key ? 'none' : '1px solid var(--border-color)', color: memberFilter === f.key ? '#000' : 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)', transition: 'all 0.15s' }}>{f.label}</button>
                            ))}
                        </div>

                        <div style={{ position: 'relative', marginBottom: '16px' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"
                                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}>
                                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
                                style={{
                                    width: '100%', padding: '9px 14px 9px 36px',
                                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-full)', color: 'var(--text-primary)',
                                    fontSize: '0.82rem', outline: 'none', fontFamily: 'var(--font-family)', boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                            {joinStatus === 'member' && (
                                <MemberAvatar person={{ id: 'you', name: myName, color: myColor, photoUrl: myPhotoUrl }} size={52} />
                            )}
                            {filteredMembers.map(member => (
                                <MemberAvatar key={member.id} person={member} size={52} />
                            ))}
                            {filteredMembers.length === 0 && joinStatus !== 'member' && (
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', width: '100%', textAlign: 'center', padding: '24px 0' }}>No members yet</div>
                            )}
                        </div>
                    </div>

                    {/* Bottom buttons — only for members */}
                    {joinStatus === 'member' && (
                        <div style={{
                            position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                            width: '100%', maxWidth: '414px', padding: '12px 20px 28px',
                            backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border-color)',
                            display: 'flex', gap: '10px', zIndex: 100, boxSizing: 'border-box',
                            boxShadow: '0 -8px 24px rgba(0,0,0,0.4)'
                        }}>
                            <button style={{ flex: 1, padding: '13px', backgroundColor: '#2EAF72', border: 'none', borderRadius: 'var(--border-radius-md)', color: 'white', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                Share
                            </button>
                            <button style={{ flex: 1, padding: '13px', backgroundColor: accentColor, border: 'none', borderRadius: 'var(--border-radius-md)', color: '#000', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>Invite Friends</button>
                        </div>
                    )}
                </div>
            )}

            {/* ── ACTIVITIES TAB ── */}
            {activeTab === 'activities' && (
                <div style={{ flex: 1, padding: '16px', paddingBottom: 80 }}>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                        {[{ key: 'open', label: `Open · ${openActivities.length}` }, { key: 'past', label: `Past · ${pastActivities.length}` }].map(f => (
                            <button key={f.key} onClick={() => setActivityFilter(f.key)} style={{ padding: '7px 16px', borderRadius: 'var(--border-radius-full)', backgroundColor: activityFilter === f.key ? accentColor : 'var(--bg-card)', border: activityFilter === f.key ? 'none' : '1px solid var(--border-color)', color: activityFilter === f.key ? '#000' : 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)', transition: 'all 0.15s' }}>{f.label}</button>
                        ))}
                    </div>

                    {shownActivities.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                            Belum ada event {activityFilter === 'open' ? 'aktif' : 'selesai'}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {shownActivities.map(act => (
                                <div key={act.id} onClick={() => handleActivityClick(act)} style={{
                                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-md)', padding: '14px',
                                    display: 'flex', gap: '14px', alignItems: 'flex-start',
                                    cursor: 'pointer'
                                }}>
                                    <div style={{ minWidth: 64, textAlign: 'center' }}>
                                        <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{act.time}</div>
                                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{act.category}</div>
                                        {act.status === 'open' && (
                                            <div style={{
                                                marginTop: 6, padding: '3px 8px',
                                                backgroundColor: `${eo.logoAccent}22`, border: `1px solid ${eo.logoAccent}55`,
                                                borderRadius: 'var(--border-radius-full)', fontSize: '0.6rem',
                                                fontWeight: 700, color: eo.logoAccent, textAlign: 'center'
                                            }}>OPEN</div>
                                        )}
                                    </div>
                                    <div style={{ width: 1, backgroundColor: 'var(--border-color)', alignSelf: 'stretch', flexShrink: 0 }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '4px' }}>{act.title}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{act.location}</span>
                                        </div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{act.joining} Joining</span>
                                            {act.waitlist > 0 && <span> · {act.waitlist} Waitlisted</span>}
                                        </div>
                                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>{act.date}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
