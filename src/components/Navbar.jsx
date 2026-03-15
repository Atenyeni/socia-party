import { useAuth } from '../context/AuthContext';

export default function Navbar({ activeTab, setActiveTab }) {
    const { currentUser, logout } = useAuth();

    return (
        <nav style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px',
            backgroundColor: 'var(--bg-base)',
            position: 'sticky',
            top: 0,
            zIndex: 50,
            borderBottom: '1px solid var(--border-color)'
        }}>
            {/* Brand */}
            <div
                onClick={() => setActiveTab('Home')}
                style={{ cursor: 'pointer' }}
            >
                <span style={{
                    fontSize: '1.5rem',
                    fontWeight: 800,
                    fontStyle: 'italic',
                    color: 'var(--primary-orange)',
                    letterSpacing: '-0.5px'
                }}>
                    socia
                </span>
            </div>

            {/* Right side: Auth and notification */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {currentUser ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '500' }}>
                            {currentUser.name}
                        </span>
                        <button
                            onClick={logout}
                            style={{
                                background: 'transparent',
                                border: '1px solid var(--border-color)',
                                color: 'var(--text-primary)',
                                padding: '4px 12px',
                                borderRadius: '16px',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: 'bold'
                            }}
                        >
                            Log Out
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setActiveTab('Login')}
                        style={{
                            background: 'var(--brand-primary)',
                            border: 'none',
                            color: 'white',
                            padding: '6px 16px',
                            borderRadius: '16px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: 'bold'
                        }}
                    >
                        Log In
                    </button>
                )}

                <button style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    position: 'relative',
                    padding: '4px'
                }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    {/* dot */}
                    <span style={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        width: 8,
                        height: 8,
                        backgroundColor: 'var(--primary-orange)',
                        borderRadius: '50%',
                        border: '2px solid var(--bg-base)'
                    }} />
                </button>
            </div>
        </nav>
    )
}
