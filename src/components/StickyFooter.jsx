export default function StickyFooter({ activeTab }) {
    if (activeTab === 'Chat') {
        return (
            <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                backgroundColor: 'var(--bg-white)', padding: '16px 20px',
                borderTop: '1px solid var(--border-color)', display: 'flex', gap: '12px', alignItems: 'center'
            }}>
                <button className="icon-btn" style={{ fontSize: '1.5rem', color: 'var(--text-gray)' }}>⊞</button>
                <input
                    type="text"
                    placeholder="Write a message..."
                    style={{
                        flex: 1, backgroundColor: 'var(--bg-light)', border: 'none',
                        borderRadius: '20px', padding: '12px 16px', fontSize: '0.9rem', outline: 'none'
                    }}
                />
                <button className="icon-btn" style={{ fontSize: '1.2rem' }}>😊</button>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #0066FF, #A020F0)' }}></div>
            </div>
        )
    }

    return (
        <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            backgroundColor: 'var(--bg-white)', padding: '16px 20px',
            borderTop: '1px solid var(--border-color)'
        }}>
            {activeTab === 'Participants' ? (
                <div className="flex gap-3">
                    <button className="btn btn-secondary" style={{ flex: 1 }}>Maybe</button>
                    <button className="btn btn-primary" style={{ flex: 2 }}>Request to join</button>
                </div>
            ) : activeTab === 'Details' ? (
                <div className="flex justify-between items-center gap-4">
                    <div>
                        <div className="text-gray text-xs mb-1">Per player</div>
                        <div className="font-bold">Rp50.000</div>
                    </div>
                    <div className="flex gap-3" style={{ flex: 1, justifyContent: 'flex-end' }}>
                        <button style={{ background: 'none', border: 'none', color: 'var(--primary-blue)', fontWeight: 600, cursor: 'pointer' }}>Message host</button>
                        <button style={{ background: 'none', border: 'none', color: 'var(--primary-blue)', fontWeight: 600, cursor: 'pointer' }}>Make Payment</button>
                        <button className="btn btn-action" style={{ padding: '8px 24px' }}>Requested</button>
                    </div>
                </div>
            ) : null}
        </div>
    )
}
