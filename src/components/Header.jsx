export default function Header({ isYellow }) {
    return (
        <header className="flex justify-between items-center" style={{
            backgroundColor: isYellow ? 'var(--primary-yellow)' : 'var(--bg-white)',
            padding: '16px 20px',
            borderBottom: isYellow ? 'none' : '1px solid var(--border-color)',
            position: 'sticky',
            top: 0,
            zIndex: 10
        }}>
            <div className="flex items-center gap-4">
                <button className="icon-btn" style={{ fontSize: '1.2rem', fontWeight: 600 }}>←</button>
            </div>
            <div className="flex items-center gap-4">
                <button className="icon-btn" style={{ fontSize: '1.2rem' }}>↗</button>
                <button className="icon-btn" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>⋮</button>
            </div>
        </header>
    )
}
