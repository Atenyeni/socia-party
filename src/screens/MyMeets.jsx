import { useMemo } from 'react'
import SocialCard from '../components/SocialCard'

export default function MyMeets({ setActiveTab, setSelectedMeet, meets, profile }) {
    // Filter meets to only those hosted by or relevant to the user
    // For now, we define "My Meets" as meets where hostName matches profile.name
    const myMeetsArgs = useMemo(() => {
        const list = meets.filter(m => m.hostName === profile.name)
        // Sort closest to today first
        list.sort((a, b) => new Date(a.isoDate) - new Date(b.isoDate))
        return list
    }, [meets, profile.name])

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '90px', display: 'flex', flexDirection: 'column' }}>

            {/* Top Bar */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '16px', backgroundColor: 'var(--bg-card)',
                borderBottom: '1px solid var(--border-color)',
                position: 'sticky', top: 0, zIndex: 10
            }}>
                <button
                    onClick={() => setActiveTab('Profile')}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px', color: 'var(--text-primary)' }}
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', flex: 1, textAlign: 'center', marginRight: '30px' }}>My Meets</h2>
            </div>

            <div style={{ padding: '16px' }}>
                <div style={{ marginBottom: '16px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Meets you have hosted or joined.
                </div>

                {myMeetsArgs.length === 0 ? (
                    <div style={{
                        textAlign: 'center', padding: '48px 24px',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
                        backgroundColor: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)',
                        border: '1px solid var(--border-color)'
                    }}>
                        <div style={{ fontSize: '2.5rem' }}>📭</div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>No meets found</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            You haven't hosted any meets yet.
                        </div>
                        <button
                            onClick={() => setActiveTab('Host')}
                            style={{
                                marginTop: '12px', padding: '8px 20px',
                                backgroundColor: 'var(--primary-orange)', color: 'white',
                                border: 'none', borderRadius: 'var(--border-radius-full)',
                                fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                                fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)'
                            }}
                        >
                            Host a Meet
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                        {myMeetsArgs.map((social, index) => {
                            const showSeparator = index === 0 || social.isoDate !== myMeetsArgs[index - 1].isoDate

                            return (
                                <div key={social.id}>
                                    {showSeparator && (
                                        <div style={{
                                            padding: '16px 4px 8px', fontSize: '0.9rem',
                                            fontWeight: 800, color: 'var(--text-primary)',
                                            display: 'flex', alignItems: 'center', gap: '8px'
                                        }}>
                                            <span>{social.date}</span>
                                            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
                                        </div>
                                    )}
                                    <SocialCard
                                        {...social}
                                        onClick={() => {
                                            if (setSelectedMeet) setSelectedMeet(social)
                                            if (setActiveTab) setActiveTab('MeetDetail')
                                        }}
                                    />
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
