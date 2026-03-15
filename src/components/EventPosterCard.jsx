export default function EventPosterCard({ title, date, guests, imageUrl, onClick }) {
    return (
        <div
            onClick={onClick}
            style={{
                backgroundColor: 'var(--bg-card)',
                borderRadius: 'var(--border-radius-lg)',
                overflow: 'hidden',
                minWidth: '260px',
                maxWidth: '260px',
                border: '1px solid var(--border-color)',
                scrollSnapAlign: 'start',
                cursor: 'pointer',
                flexShrink: 0
            }}
        >
            {/* Image */}
            <div style={{
                height: '160px',
                backgroundColor: '#222',
                backgroundImage: imageUrl ? `url(${imageUrl})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative'
            }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)' }} />
                {/* Date badge */}
                <div style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    backgroundColor: 'var(--primary-orange)',
                    color: 'white',
                    padding: '4px 10px',
                    borderRadius: 'var(--border-radius-full)',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.5px'
                }}>
                    {date}
                </div>
            </div>

            {/* Content */}
            <div style={{ padding: '14px' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>{title}</h3>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'flex' }}>
                        {['#FF6B00', '#3A6BE0'].map((color, i) => (
                            <div key={i} style={{
                                width: 22,
                                height: 22,
                                borderRadius: '50%',
                                backgroundColor: color,
                                border: '2px solid var(--bg-card)',
                                marginLeft: i > 0 ? '-7px' : 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.55rem',
                                fontWeight: 700,
                                color: 'white'
                            }}>
                                {guests.split(',')[i]?.trim().charAt(0) || '?'}
                            </div>
                        ))}
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{guests} and +285 others</span>
                </div>
            </div>
        </div>
    )
}
