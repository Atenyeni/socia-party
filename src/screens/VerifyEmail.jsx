import React, { useEffect, useState } from 'react';

function VerifyEmail({ setActiveTab }) {
    const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
    const [message, setMessage] = useState('Verifying your email...');

    useEffect(() => {
        // Basic way to extract token from URL since we are managing routing without React Router yet
        // The URL will look like: http://localhost:5173/verify-email/TOKEN_XYZ
        const pathParts = window.location.pathname.split('/');
        const tokenArg = pathParts[pathParts.length - 1];

        if (!tokenArg || tokenArg === 'verify-email') {
            setStatus('error');
            setMessage('No verification token found');
            return;
        }

        const verifyToken = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/auth/verify/${tokenArg}`);
                const data = await response.json();

                if (response.ok) {
                    setStatus('success');
                    setMessage('Email verified successfully! You can now log in.');
                } else {
                    setStatus('error');
                    setMessage(data.error || 'Failed to verify email. The link might be expired.');
                }
            } catch (err) {
                setStatus('error');
                setMessage('Network error occurred during verification.');
            }
        };

        verifyToken();
    }, []);

    const goHome = () => {
        // Clear URL and go back to root without full reload
        window.history.pushState({}, '', '/');
        setActiveTab('Login');
    };

    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', minHeight: '80vh', justifyContent: 'center', textAlign: 'center' }}>
            <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '40px',
                backgroundColor: status === 'success' ? '#48bb78' : status === 'error' ? '#fc8181' : '#ed8936',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '40px',
                color: 'white',
                marginBottom: '16px'
            }}>
                {status === 'verifying' && '⏳'}
                {status === 'success' && '✓'}
                {status === 'error' && '✕'}
            </div>

            <h1 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>
                {status === 'verifying' ? 'Verifying...' : status === 'success' ? 'Verified!' : 'Verification Failed'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{message}</p>

            {status !== 'verifying' && (
                <button
                    onClick={goHome}
                    style={{ padding: '14px 32px', borderRadius: '24px', backgroundColor: 'var(--brand-primary)', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
                >
                    {status === 'success' ? 'Go to Login' : 'Back to Home'}
                </button>
            )}
        </div>
    );
}

export default VerifyEmail;
