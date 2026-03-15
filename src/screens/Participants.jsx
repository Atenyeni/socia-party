import ParticipantGrid from '../components/ParticipantGrid';

export default function Participants() {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ backgroundColor: 'var(--bg-light)', padding: '16px 20px', fontSize: '0.85rem' }}>
                <div className="flex justify-between items-center mb-4">
                    <span className="text-blue font-semibold">Fri, Mar 06 @7:00 AM</span>
                </div>
                <h1 className="text-uppercase mb-4" style={{ fontSize: '1.2rem', lineHeight: '1.4' }}>
                    [75K] COMMUNITY GAME | EARLY RISER FUN & SOCIAL | 300K PRIZE FOR WINNER
                </h1>
            </div>
            <ParticipantGrid />
        </div>
    )
}
