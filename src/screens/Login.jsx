import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Login({ setActiveTab }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showResend, setShowResend] = useState(false);
    const [resendEmail, setResendEmail] = useState('');
    const [resendMessage, setResendMessage] = useState('');
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setShowResend(false);
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (response.ok) {
                login(data.user, data.token);
                setActiveTab('SocialsHome');
            } else {
                setError(data.error || 'Failed to login');
                if (data.needsVerification) {
                    setShowResend(true);
                    setResendEmail(data.email || email);
                }
            }
        } catch (err) {
            setError('Cannot connect to server. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendVerification = async () => {
        setResendMessage('');
        try {
            const response = await fetch(`${API_URL}/auth/resend-verification`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resendEmail })
            });
            const data = await response.json();
            if (response.ok) {
                setResendMessage('✅ Verification email sent! Check your inbox.');
            } else {
                setResendMessage(`❌ ${data.error}`);
            }
        } catch {
            setResendMessage('❌ Failed to resend. Try again later.');
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setError('');
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/auth/google`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ googleToken: credentialResponse.credential })
            });
            const data = await response.json();

            if (response.ok) {
                login(data.user, data.token);
                setActiveTab('SocialsHome');
            } else {
                setError(data.error || 'Google login failed');
            }
        } catch (err) {
            setError('Google login failed. Check your internet connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleError = () => {
        setError('Google Sign-In failed. Make sure your browser allows popups, or try email login.');
    };

    const inputStyle = {
        padding: '12px',
        borderRadius: '10px',
        border: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-card)',
        color: 'var(--text-primary)',
        fontSize: '15px',
        width: '100%',
        boxSizing: 'border-box'
    };

    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', minHeight: '80vh', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🎉</div>
                <h1 style={{ color: 'var(--text-primary)', marginBottom: '8px', fontSize: '1.8rem', fontWeight: 800 }}>Welcome Back</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Log in to discover events near you</p>
            </div>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {error && (
                    <div style={{ backgroundColor: 'rgba(255,68,68,0.1)', color: '#ff6666', padding: '12px', borderRadius: '10px', fontSize: '14px', border: '1px solid rgba(255,68,68,0.2)' }}>
                        {error}
                    </div>
                )}

                {showResend && (
                    <div style={{ backgroundColor: 'rgba(255,107,0,0.08)', border: '1px solid rgba(255,107,0,0.3)', padding: '12px', borderRadius: '10px' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '0 0 8px 0' }}>
                            Your email isn't verified yet.
                        </p>
                        {resendMessage ? (
                            <p style={{ color: resendMessage.startsWith('✅') ? '#48bb78' : '#fc8181', fontSize: '13px', margin: 0 }}>{resendMessage}</p>
                        ) : (
                            <button type="button" onClick={handleResendVerification}
                                style={{ color: 'var(--primary-orange)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13px', padding: 0, fontFamily: 'var(--font-family)' }}>
                                Resend verification email →
                            </button>
                        )}
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email" required style={inputStyle} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password" required style={inputStyle} />
                </div>

                <button type="submit" disabled={loading}
                    style={{ padding: '14px', borderRadius: '50px', backgroundColor: 'var(--primary-orange)', color: 'white', border: 'none', fontWeight: 800, fontSize: '1rem', marginTop: '8px', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, fontFamily: 'var(--font-family)', boxShadow: 'var(--shadow-orange)', transition: 'all 0.2s ease' }}>
                    {loading ? 'Logging in...' : 'Log In'}
                </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
                <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>OR</span>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    useOneTap={false}
                    shape="pill"
                    text="signin_with"
                    size="large"
                />
            </div>

            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
                Don't have an account?{' '}
                <span onClick={() => setActiveTab('Signup')}
                    style={{ color: 'var(--primary-orange)', fontWeight: 800, cursor: 'pointer' }}>
                    Sign Up
                </span>
            </div>
        </div>
    );
}

export default Login;
