import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function VerifyEmail({ setActiveTab }) {
    const { login } = useAuth();
    const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
    const [message, setMessage] = useState('Verifying your email...');

    const called = React.useRef(false);
    useEffect(() => {
        if (called.current) return;
        called.current = true;

        const pathParts = window.location.pathname.split('/');
        const tokenArg = pathParts[pathParts.length - 1];

        if (!tokenArg || tokenArg === 'verify-email') {
            setStatus('error');
            setMessage('No verification token found in the URL.');
            return;
        }

        const verifyToken = async () => {
            try {
                const response = await fetch(`${API_URL}/auth/verify/${tokenArg}`);
                const data = await response.json();

                if (response.ok) {
                    setStatus('success');
                    setMessage('Email verified! Logging you in...');
                    if (data.token && data.user) {
                        login(data.user, data.token);
                        setTimeout(() => {
                            window.history.replaceState({}, '', '/');
                            setActiveTab('SocialsHome');
                        }, 1500);
                    }
                } else {
                    setStatus('error');
                    setMessage(data.error || 'Verification failed. The link may have expired.');
                }
            } catch (err) {
                setStatus('error');
                setMessage('Network error. Make sure the server is running and try again.');
            }
        };

        verifyToken();
    }, []);

    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', minHeight: '80vh', justifyContent: 'center', textAlign: 'center' }}>
            <div style={{
                width: 80, height: 80, borderRadius: '50%',
                backgroundColor: status === 'success' ? 'rgba(72,187,120,0.2)' : status === 'error' ? 'rgba(252,129,129,0.2)' : 'rgba(255,107,0,0.15)',
                border: `2px solid ${status === 'success' ? '#48bb78' : status === 'error' ? '#fc8181' : 'var(--primary-orange)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem'
            }}>
                {status === 'verifying' && '⏳'}
                {status === 'success' && '✅'}
                {status === 'error' && '❌'}
            </div>

            <div>
                <h1 style={{ color: 'var(--text-primary)', marginBottom: '8px', fontSize: '1.6rem', fontWeight: 800 }}>
                    {status === 'verifying' ? 'Verifying...' : status === 'success' ? 'Email Verified!' : 'Verification Failed'}
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{message}</p>
            </div>

            {status === 'success' && (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Redirecting you to the app...
                </div>
            )}

            {status === 'error' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                    <button onClick={() => setActiveTab('Login')}
                        style={{ padding: '14px', borderRadius: '50px', backgroundColor: 'var(--primary-orange)', color: 'white', border: 'none', fontWeight: 800, cursor: 'pointer', fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)' }}>
                        Go to Login
                    </button>
                    <button onClick={() => { window.history.replaceState({}, '', '/'); setActiveTab('SocialsHome'); }}
                        style={{ padding: '12px', borderRadius: '50px', backgroundColor: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', cursor: 'pointer', fontFamily: 'var(--font-family)' }}>
                        Browse App
                    </button>
                </div>
            )}
        </div>
    );
}

export default VerifyEmail;
