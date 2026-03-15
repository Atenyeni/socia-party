export default function EventChat() {
    return (
        <div style={{ backgroundColor: 'var(--bg-light)', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Top Header Match - Chat Header Context */}
            <div style={{ padding: '20px', backgroundColor: 'var(--primary-yellow)' }}>
                <h1 className="text-uppercase mb-3" style={{ fontSize: '1.2rem', lineHeight: '1.4' }}>
                    INTENSE 7P/C BEGINNER ONLY ...
                </h1>
                <p className="text-sm">Trial prices available. Let's play!</p>
            </div>

            <div style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
                <div style={{
                    backgroundColor: 'var(--alert-yellow)',
                    color: 'var(--alert-text)',
                    padding: '12px 16px',
                    borderRadius: 'var(--border-radius-md)',
                    fontSize: '0.85rem',
                    display: 'flex',
                    gap: '8px',
                    marginBottom: '24px',
                    boxShadow: 'var(--shadow-sm)'
                }}>
                    <span>🕒</span>
                    <span style={{ lineHeight: '1.4' }}>You have requested. Please wait for the host to confirm you before coming.</span>
                </div>

                <div style={{ textAlign: 'center', margin: '20px 0' }}>
                    <span style={{
                        backgroundColor: '#EAEAEA',
                        color: 'var(--text-gray)',
                        fontSize: '0.75rem',
                        padding: '4px 12px',
                        borderRadius: '16px',
                        fontWeight: 500
                    }}>
                        Naufal, Chen, Anjalysa, Ryu has joined the conversation.
                    </span>
                </div>

                {/* Placeholder Chat Messages */}
                <div className="flex gap-3 mb-4">
                    <div className="avatar" style={{ width: 32, height: 32, backgroundColor: '#FF9800', flexShrink: 0 }}>A</div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm">Anjalysa</span>
                            <span className="text-gray text-xxs">05:40 AM</span>
                        </div>
                        <div style={{ backgroundColor: 'white', padding: '10px 14px', borderRadius: '0 16px 16px 16px', fontSize: '0.9rem', boxShadow: 'var(--shadow-sm)', display: 'inline-block' }}>
                            Hi everyone! Can't wait for Friday! 🎾
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 mb-4 flex-row-reverse">
                    <div className="avatar" style={{ width: 32, height: 32, backgroundColor: '#0066FF', flexShrink: 0, color: 'white' }}>RY</div>
                    <div className="flex flex-col items-end">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-gray text-xxs">05:45 AM</span>
                            <span className="font-bold text-sm">Ryu</span>
                        </div>
                        <div style={{ backgroundColor: 'var(--primary-blue)', color: 'white', padding: '10px 14px', borderRadius: '16px 0 16px 16px', fontSize: '0.9rem', boxShadow: 'var(--shadow-sm)', display: 'inline-block' }}>
                            Same here! See you all then.
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
