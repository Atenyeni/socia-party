import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const MIDTRANS_CLIENT_KEY = import.meta.env.VITE_MIDTRANS_CLIENT_KEY || '';

// Helper to open Midtrans Snap popup
const openMidtransSnap = (snapToken, onSuccess, onPending, onError, onClose) => {
    if (typeof window.snap === 'undefined') {
        alert('Payment gateway not loaded. Please refresh the page and try again.');
        return;
    }
    window.snap.pay(snapToken, {
        onSuccess,
        onPending,
        onError,
        onClose,
    });
};

export default function EOMembership({ setActiveTab }) {
    const { currentUser, login, token } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const isEO = currentUser?.role === 'EO';
    const membershipExpiry = currentUser?.eoMembershipExpiry ? new Date(currentUser.eoMembershipExpiry) : null;
    const isExpired = membershipExpiry ? membershipExpiry < new Date() : true;

    const handleUpgrade = async () => {
        setIsLoading(true);
        setError('');

        try {
            // Ask backend for Midtrans Snap token
            const { data } = await api.post('/payments/midtrans/eo-membership');

            if (!data.snapToken) {
                setError('Failed to initiate payment. Please try again.');
                setIsLoading(false);
                return;
            }

            setIsLoading(false);

            // Open Midtrans Snap popup
            openMidtransSnap(
                data.snapToken,
                async (result) => {
                    // Payment SUCCESS - webhook will update DB, but let's also do a direct upgrade call
                    setIsLoading(true);
                    try {
                        const upgradeRes = await api.post('/auth/upgrade');
                        if (upgradeRes.data?.user && upgradeRes.data?.token) {
                            login(upgradeRes.data.user, upgradeRes.data.token);
                        }
                        setSuccessMsg('🎉 Selamat! Kamu sekarang adalah EO. Membership aktif 30 hari.');
                        setTimeout(() => setActiveTab('HostEvent'), 2000);
                    } catch {
                        setSuccessMsg('Pembayaran berhasil! Refresh app untuk melihat perubahan.');
                    } finally {
                        setIsLoading(false);
                    }
                },
                (result) => {
                    // Pending
                    setError('Pembayaran sedang diproses. Cek email kamu untuk instruksi lanjutan.');
                },
                (result) => {
                    // Failed
                    setError('Pembayaran gagal. Silakan coba lagi.');
                },
                () => {
                    // Popup closed
                }
            );
        } catch (err) {
            console.error('EO membership error:', err);
            setError(err.message || 'Gagal memproses pembayaran. Pastikan backend berjalan.');
            setIsLoading(false);
        }
    };

    const features = [
        'Post unlimited events di Socia',
        'Set custom ticket & table pricing',
        'Upload venue table layout',
        'Kelola komunitas EO',
        'Verified EO Badge 🏆',
    ];

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '16px', backgroundColor: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 10 }}>
                <button onClick={() => setActiveTab('Events')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', flex: 1, textAlign: 'center', marginRight: '30px' }}>EO Membership</h2>
            </div>

            <div style={{ width: '100%', maxWidth: '500px', padding: '24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

                <div style={{ fontSize: '3rem', marginBottom: '8px' }}>🚀</div>
                <h1 style={{ color: 'var(--text-primary)', fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px' }}>
                    {isEO && !isExpired ? 'Kamu sudah EO!' : 'Jadi Event Organizer'}
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '28px' }}>
                    {isEO && !isExpired
                        ? `Membership aktif sampai ${membershipExpiry?.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`
                        : isEO && isExpired
                        ? 'Membership kamu sudah expired. Perpanjang untuk terus post events.'
                        : 'Unlock tools eksklusif untuk host premium events dan bangun komunitas di Socia.'}
                </p>

                {/* Pricing Card */}
                <div style={{
                    width: '100%',
                    background: 'linear-gradient(135deg, var(--bg-card) 0%, #1a1510 100%)',
                    border: '2px solid var(--primary-orange)',
                    borderRadius: '24px',
                    padding: '32px 24px',
                    boxShadow: '0 8px 32px rgba(255, 107, 0, 0.15)',
                    position: 'relative', overflow: 'hidden'
                }}>
                    <div style={{ position: 'absolute', top: 0, right: 0, backgroundColor: 'var(--primary-orange)', color: 'white', padding: '6px 16px', fontSize: '0.7rem', fontWeight: 800, borderBottomLeftRadius: '16px' }}>
                        BULANAN
                    </div>

                    <h2 style={{ color: 'var(--text-primary)', fontSize: '1.3rem', fontWeight: 800, marginBottom: '4px' }}>EO Membership</h2>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '16px' }}>Aktif 30 hari setelah pembayaran</div>
                    <div style={{ color: 'var(--primary-orange)', fontSize: '2.5rem', fontWeight: 900, marginBottom: '24px' }}>
                        <span style={{ fontSize: '1.1rem', verticalAlign: 'top', opacity: 0.8 }}>Rp</span> 399.000<span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>/bln</span>
                    </div>

                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {features.map((feature, i) => (
                            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500 }}>
                                <div style={{ backgroundColor: 'rgba(72,187,120,0.15)', color: '#48bb78', width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, flexShrink: 0 }}>✓</div>
                                {feature}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Messages */}
                {error && (
                    <div style={{ color: '#fc8181', fontSize: '0.85rem', marginTop: '16px', padding: '12px', backgroundColor: 'rgba(252,129,129,0.1)', borderRadius: '10px', width: '100%', border: '1px solid rgba(252,129,129,0.2)' }}>
                        {error}
                    </div>
                )}
                {successMsg && (
                    <div style={{ color: '#48bb78', fontSize: '0.9rem', marginTop: '16px', padding: '12px', backgroundColor: 'rgba(72,187,120,0.1)', borderRadius: '10px', width: '100%', border: '1px solid rgba(72,187,120,0.2)', fontWeight: 600 }}>
                        {successMsg}
                    </div>
                )}

                {/* CTA Button */}
                <div style={{ marginTop: '24px', width: '100%' }}>
                    {isEO && !isExpired ? (
                        <button onClick={() => setActiveTab('HostEvent')}
                            style={{ width: '100%', padding: '18px', backgroundColor: '#48bb78', color: 'white', border: 'none', borderRadius: '50px', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>
                            Post Event Sekarang →
                        </button>
                    ) : (
                        <button onClick={handleUpgrade} disabled={isLoading}
                            style={{ width: '100%', padding: '18px', backgroundColor: isLoading ? 'var(--bg-card-3)' : 'var(--primary-orange)', color: isLoading ? 'var(--text-muted)' : 'white', border: 'none', borderRadius: '50px', fontSize: '1rem', fontWeight: 800, cursor: isLoading ? 'not-allowed' : 'pointer', boxShadow: isLoading ? 'none' : 'var(--shadow-orange)', fontFamily: 'var(--font-family)', transition: 'all 0.2s ease' }}>
                            {isLoading ? 'Memproses...' : isEO && isExpired ? '🔄 Perpanjang Membership — Rp 399.000' : '🚀 Beli Membership — Rp 399.000/bln'}
                        </button>
                    )}
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        🔒 <span>Pembayaran aman via Midtrans</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
