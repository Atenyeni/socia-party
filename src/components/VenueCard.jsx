export default function VenueCard({ name, capacity, imageUrl, onClick }) {
    return (
        <div
            onClick={onClick}
            style={{
                borderRadius: 'var(--border-radius-lg)',
                overflow: 'hidden',
                minWidth: '200px',
                maxWidth: '200px',
                height: '140px',
                cursor: 'pointer',
                flexShrink: 0,
                position: 'relative',
                scrollSnapAlign: 'start',
                border: '1px solid var(--border-color)'
            }}
        >
            {/* Background image */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: imageUrl ? `url(${imageUrl})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundColor: 'var(--bg-card)'
            }} />
            {/* Gradient overlay */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)'
            }} />
            {/* Text */}
            <div style={{ position: 'absolute', bottom: 12, left: 12, right: 12 }}>
                <div style={{ color: 'white', fontWeight: 700, fontSize: '0.9rem' }}>{name}</div>
                <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.72rem', marginTop: '2px' }}>
                    {capacity} People
                </div>
            </div>
        </div>
    )
}
