// Reusable mini-avatar: shows photo or colored initial
function MiniAvatar({ name = '?', photoUrl, avatarColor = '#FF6B00', size = 26, border = '2px solid var(--bg-card)', marginLeft = 0 }) {
    return (
        <div style={{
            width: size, height: size, borderRadius: '50%',
            backgroundColor: photoUrl ? 'transparent' : avatarColor,
            border, marginLeft,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: size * 0.38, fontWeight: 700, color: 'white',
            overflow: 'hidden', flexShrink: 0
        }}>
            {photoUrl
                ? <img src={photoUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : name.charAt(0).toUpperCase()
            }
        </div>
    )
}

function formatPrice(price) {
    if (!price) return null
    if (typeof price === 'string' && price.toUpperCase().endsWith('K')) {
        return Number(parseInt(price) * 1000).toLocaleString('id-ID')
    }
    return Number(price).toLocaleString('id-ID')
}

// Converts a raw ISO string like '2026-03-18T00:00:00.000Z' into 'Wed, Mar 18'
// Leaves existing 'Fri, Mar 6' formats alone.
function formatDateStr(dateStr) {
    if (!dateStr || !dateStr.includes('T')) return dateStr;
    const d = new Date(dateStr);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

export default function SocialCard({
    hostName, hostPhotoUrl, hostAvatarColor,
    title, location, date, time,
    currentSlots, totalSlots, price,
    participants = [],
    onClick
}) {
    const spotsLeft = totalSlots - currentSlots

    return (
        <div
            onClick={onClick}
            style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-lg)',
                padding: '16px',
                position: 'relative',
                marginBottom: '12px',
                cursor: onClick ? 'pointer' : 'default',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
            }}
            onMouseEnter={e => onClick && (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={e => onClick && (e.currentTarget.style.transform = 'translateY(0)')}
        >
            {/* Spots left badge */}
            <div style={{
                position: 'absolute', top: 14, right: 14,
                backgroundColor: spotsLeft === 0 ? '#555' : 'var(--primary-orange)',
                color: 'white', borderRadius: 'var(--border-radius-full)',
                fontSize: '0.7rem', fontWeight: 700, padding: '4px 12px'
            }}>
                {spotsLeft === 0 ? 'Full' : `${spotsLeft} spots left`}
            </div>

            {/* Host row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <MiniAvatar
                    name={hostName}
                    photoUrl={hostPhotoUrl}
                    avatarColor={hostAvatarColor || 'var(--primary-orange)'}
                    size={36}
                    border="2px solid var(--primary-orange)"
                />
                <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Hosted by</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{hostName}</div>
                </div>
            </div>

            {/* Title */}
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '12px' }}>
                {title}
            </h3>

            {/* Meta info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--primary-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                    </svg>
                    {location}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--primary-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                    </svg>
                    {formatDateStr(date)} • {time}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--primary-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    {currentSlots}/{totalSlots} joined
                </div>
            </div>

            {/* Bottom row: participant avatars + price */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {price && (
                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        Rp {formatPrice(price)}
                    </div>
                )}
            </div>
        </div>
    )
}
