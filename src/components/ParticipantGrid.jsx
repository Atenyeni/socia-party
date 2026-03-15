const FALLBACK_COLORS = ['#FF6B00', '#3A6BE0', '#2EAF72', '#E040FB', '#FF4081', '#00BCD4', '#FF9800', '#8BC34A']

function Avatar({ name = '?', photoUrl, avatarColor, size = 64 }) {
    return (
        <div style={{
            width: size, height: size, borderRadius: '50%',
            backgroundColor: photoUrl ? 'transparent' : (avatarColor || FALLBACK_COLORS[name.charCodeAt(0) % FALLBACK_COLORS.length]),
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: size * 0.35, fontWeight: 800, color: 'white',
            overflow: 'hidden', flexShrink: 0,
            border: '2px solid var(--border-color)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
        }}>
            {photoUrl
                ? <img src={photoUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : name.charAt(0).toUpperCase()
            }
        </div>
    )
}

export default function ParticipantGrid({ participants = [], totalSlots = 12, title, date }) {
    const confirmedCount = participants.length
    const openSlots = Array.from({ length: Math.max(0, totalSlots - confirmedCount) })

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', padding: '20px 16px 100px', minHeight: '100%' }}>
            {/* Header */}
            {(title || date) && (
                <div style={{ marginBottom: '16px' }}>
                    {date && <div style={{ fontSize: '0.75rem', color: 'var(--primary-orange)', fontWeight: 700, marginBottom: '4px' }}>{date}</div>}
                    {title && <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.3 }}>{title}</div>}
                </div>
            )}

            {/* Counters */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', fontSize: '0.72rem', fontWeight: 700 }}>
                <div style={{ color: 'var(--text-muted)' }}>PARTICIPANTS</div>
                <div style={{ color: 'var(--primary-orange)' }}>CONFIRMED • {confirmedCount}/{totalSlots}</div>
            </div>

            {/* Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '20px 10px',
                justifyItems: 'center'
            }}>
                {participants.map((user, i) => (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                        <Avatar name={user.name} photoUrl={user.photoUrl} avatarColor={user.avatarColor} />
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 600, textAlign: 'center', maxWidth: 64, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {user.name?.split(' ')[0] || '?'}
                        </span>
                    </div>
                ))}

                {/* Open Slots */}
                {openSlots.map((_, i) => (
                    <div key={`open-${i}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                        <div style={{
                            width: 64, height: 64, borderRadius: '50%',
                            backgroundColor: 'transparent',
                            border: '2px dashed var(--border-color)',
                            color: 'var(--text-muted)',
                            fontSize: '1.5rem',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>+</div>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Open</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
