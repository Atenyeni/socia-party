import { useRef, useEffect } from 'react'

const SEED_MESSAGES = [
    { id: 's1', type: 'system', text: 'Chat group dibuat. Selamat datang! 🎉', ts: new Date(Date.now() - 18 * 60000) },
    { id: 's2', type: 'msg', senderId: 'kevin', senderName: 'Kevin', avatarColor: '#3A6BE0', photoUrl: null, text: 'Halo semua! Siap untuk malam ini? 🔥', ts: new Date(Date.now() - 12 * 60000) },
    { id: 's3', type: 'msg', senderId: 'amanda', senderName: 'Amanda', avatarColor: '#2EAF72', photoUrl: null, text: 'Siap banget! Dress code apa nih?', ts: new Date(Date.now() - 8 * 60000) },
    { id: 's4', type: 'msg', senderId: 'kevin', senderName: 'Kevin', avatarColor: '#3A6BE0', photoUrl: null, text: 'All black preferably 😎', ts: new Date(Date.now() - 5 * 60000) },
]

function Avatar({ name = '?', photoUrl, avatarColor = '#FF6B00', size = 30 }) {
    return (
        <div style={{
            width: size, height: size, borderRadius: '50%', flexShrink: 0,
            backgroundColor: photoUrl ? 'transparent' : avatarColor,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: size * 0.38, fontWeight: 700, color: 'white', overflow: 'hidden'
        }}>
            {photoUrl
                ? <img src={photoUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : name.charAt(0).toUpperCase()
            }
        </div>
    )
}

function formatTime(date) {
    if (!date) return ''
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

export default function MeetChat({ profile, meet, messages, setMessages }) {
    // Use persisted messages from parent, or seed with defaults on first load
    const msgs = messages || SEED_MESSAGES
    const inputRef = useRef(null)
    const bottomRef = useRef(null)

    useEffect(() => {
        // Seed messages into persistent store if not already seeded
        if (!messages) {
            setMessages(SEED_MESSAGES)
        }
    }, [meet?.id])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [msgs.length])

    const sendMessage = () => {
        const text = inputRef.current?.value?.trim()
        if (!text) return
        const newMsg = {
            id: Date.now().toString(),
            type: 'msg',
            senderId: 'me',
            senderName: profile?.name || 'You',
            avatarColor: profile?.avatarColor || '#FF6B00',
            photoUrl: profile?.photoUrl || null,
            text,
            ts: new Date()
        }
        setMessages([...msgs, newMsg])
        inputRef.current.value = ''
        inputRef.current.focus()
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>

            {/* ── Message List ── */}
            <div style={{
                flex: 1, overflowY: 'auto', padding: '16px 16px 8px',
                display: 'flex', flexDirection: 'column', gap: '12px'
            }}>
                {/* Who's here pill */}
                <div style={{
                    textAlign: 'center', padding: '6px 12px',
                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-full)', fontSize: '0.7rem',
                    color: 'var(--text-muted)', alignSelf: 'center'
                }}>
                    👥 {meet?.hostName} dan peserta lainnya ada di chat ini
                </div>

                {msgs.map((msg, idx) => {
                    if (msg.type === 'system') {
                        return (
                            <div key={msg.id || idx} style={{ textAlign: 'center' }}>
                                <span style={{
                                    backgroundColor: 'var(--bg-card-2)', color: 'var(--text-muted)',
                                    fontSize: '0.68rem', padding: '4px 12px',
                                    borderRadius: 'var(--border-radius-full)', fontWeight: 600
                                }}>{msg.text}</span>
                            </div>
                        )
                    }

                    const isMe = msg.senderId === 'me'
                    return (
                        <div key={msg.id || idx} style={{
                            display: 'flex', gap: '8px',
                            flexDirection: isMe ? 'row-reverse' : 'row',
                            alignItems: 'flex-end'
                        }}>
                            {!isMe && (
                                <Avatar name={msg.senderName} photoUrl={msg.photoUrl} avatarColor={msg.avatarColor} size={28} />
                            )}
                            <div style={{ maxWidth: '72%', display: 'flex', flexDirection: 'column', gap: '3px', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                                {!isMe && (
                                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, paddingLeft: '2px' }}>
                                        {msg.senderName}
                                    </div>
                                )}
                                <div style={{
                                    padding: '10px 14px',
                                    backgroundColor: isMe ? 'var(--primary-orange)' : 'var(--bg-card)',
                                    color: isMe ? 'white' : 'var(--text-primary)',
                                    borderRadius: isMe ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
                                    fontSize: '0.88rem', lineHeight: 1.4,
                                    border: isMe ? 'none' : '1px solid var(--border-color)',
                                    boxShadow: isMe ? '0 2px 8px rgba(255,107,0,0.25)' : '0 1px 4px rgba(0,0,0,0.2)'
                                }}>
                                    {msg.text}
                                </div>
                                <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', paddingLeft: '2px', paddingRight: '2px' }}>
                                    {formatTime(msg.ts)}
                                </div>
                            </div>
                            {isMe && (
                                <Avatar name={profile?.name || 'Y'} photoUrl={profile?.photoUrl} avatarColor={profile?.avatarColor || '#FF6B00'} size={28} />
                            )}
                        </div>
                    )
                })}
                <div ref={bottomRef} />
            </div>

            {/* ── Input bar ── */}
            <div style={{
                padding: '10px 12px',
                backgroundColor: 'var(--bg-card)',
                borderTop: '1px solid var(--border-color)',
                display: 'flex', gap: '8px', alignItems: 'flex-end'
            }}>
                <Avatar name={profile?.name || 'Y'} photoUrl={profile?.photoUrl} avatarColor={profile?.avatarColor || '#FF6B00'} size={32} />
                <textarea
                    ref={inputRef}
                    onKeyDown={handleKeyDown}
                    placeholder="Ketik pesan..."
                    rows={1}
                    style={{
                        flex: 1, padding: '10px 14px',
                        backgroundColor: 'var(--bg-card-2)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '20px', color: 'var(--text-primary)',
                        fontSize: '0.88rem', resize: 'none', outline: 'none',
                        fontFamily: 'var(--font-family)', lineHeight: 1.4,
                        boxSizing: 'border-box', maxHeight: '100px', overflowY: 'auto'
                    }}
                />
                <button
                    onClick={sendMessage}
                    style={{
                        width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                        backgroundColor: 'var(--primary-orange)',
                        border: 'none', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: 'var(--shadow-orange)', transition: 'opacity 0.15s ease'
                    }}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                </button>
            </div>
        </div>
    )
}
