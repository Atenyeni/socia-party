import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';

function Login({ setActiveTab }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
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
            }
        } catch (err) {
            setError('Something went wrong. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setError('');
        setLoading(true);
        try {
            const response = await fetch('http://localhost:5000/api/auth/google', {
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
            setError('Something went wrong with Google login. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', minHeight: '80vh', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
                <h1 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>Welcome Back</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Log in to discover more events</p>
            </div>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {error && <div style={{ backgroundColor: 'var(--error-bg, #ffcccc)', color: 'var(--error-text, #cc0000)', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>{error}</div>}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                        style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                    />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                        style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{ padding: '14px', borderRadius: '24px', backgroundColor: 'var(--brand-primary)', color: 'white', border: 'none', fontWeight: 'bold', marginTop: '16px', cursor: 'pointer', opacity: loading ? 0.7 : 1 }}
                >
                    {loading ? 'Logging in...' : 'Log In'}
                </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '8px 0' }}>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>OR</span>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError('Google Sign-In failed')}
                    useOneTap
                    shape="circle"
                />
            </div>

            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
                Don't have an account? <span onClick={() => setActiveTab('Signup')} style={{ color: 'var(--brand-primary)', fontWeight: 'bold', cursor: 'pointer' }}>Sign Up</span>
            </div>
        </div>
    );
}

export default Login;
