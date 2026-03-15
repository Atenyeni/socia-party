export default function Tabs({ activeTab, setActiveTab, isYellow }) {
    const tabs = ['Details', 'Participants', 'Payment', 'Matches', 'Chat'];

    return (
        <div className="tabs-container" style={{
            display: 'flex',
            overflowX: 'auto',
            backgroundColor: isYellow ? 'var(--primary-yellow)' : 'var(--bg-white)',
            padding: '0 20px',
            borderBottom: '1px solid var(--border-color)',
            scrollbarWidth: 'none', // hide scrollbar Firefox
        }}>
            {tabs.map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                        background: 'none',
                        border: 'none',
                        borderBottom: activeTab === tab ? '3px solid var(--primary-blue)' : '3px solid transparent',
                        color: activeTab === tab ? 'var(--primary-blue)' : 'var(--text-gray)',
                        fontWeight: activeTab === tab ? 700 : 600,
                        padding: '12px 16px',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.2sease'
                    }}
                >
                    {tab}
                </button>
            ))}
        </div>
    )
}
