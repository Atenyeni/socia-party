export default function BottomNav({ activeTab, setActiveTab }) {
    const navItems = [
        {
            id: 'SocialsHome',
            label: 'Socials',
            icon: (active) => (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? 'var(--primary-orange)' : 'var(--text-muted)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
            )
        },
        {
            id: 'Events',
            label: 'Events',
            icon: (active) => (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? 'var(--primary-orange)' : 'var(--text-muted)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
            )
        },
        {
            id: 'Communities',
            label: 'Community',
            icon: (active) => (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? 'var(--primary-orange)' : 'var(--text-muted)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
            )
        },
        {
            id: 'Profile',
            label: 'Profile',
            icon: (active) => (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? 'var(--primary-orange)' : 'var(--text-muted)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
            )
        }
    ]

    // Hide on detail/booking screens
    const hiddenTabs = ['EventDetails', 'Booking', 'MeetDetail', 'EODetail']
    if (hiddenTabs.includes(activeTab)) return null

    return (
        <nav style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            backgroundColor: 'var(--bg-card)',
            borderTop: '1px solid var(--border-color)',
            padding: '8px 0 20px',
            position: 'sticky',
            bottom: 0,
            zIndex: 50,
        }}>
            {navItems.map(item => {
                const isActive = activeTab === item.id || (item.id === 'SocialsHome' && activeTab === 'SocialsHome')
                const isHost = item.id === 'Host'
                return (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: isHost ? '2px' : '4px',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px 12px',
                            minWidth: '52px'
                        }}
                    >
                        {item.icon(isActive)}
                        <span style={{
                            fontSize: '0.6rem',
                            fontWeight: 600,
                            color: isActive ? 'var(--primary-orange)' : 'var(--text-muted)',
                            transition: 'color 0.15s ease',
                            fontFamily: 'var(--font-family)'
                        }}>
                            {item.label}
                        </span>
                    </button>
                )
            })}
        </nav>
    )
}
