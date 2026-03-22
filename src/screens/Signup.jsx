import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Signup({ setActiveTab }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // In dev mode without email, devVerifyToken is returned — auto-verify
                if (data.devVerifyToken) {
                    try {
                        const vRes = await fetch(`${API_URL}/auth/verify-email/${data.devVerifyToken}`);
                        const vData = await vRes.json();
                        if (vRes.ok && vData.token) {
                            login(vData.user, vData.token);
                            setActiveTab('SocialsHome');
                            return;
                        }
                    } catch (_) {}
                }
                setSuccess('Account created! Check your email to verify, then log in.');
            } else {
                setError(data.error || 'Failed to sign up');
            }
        } catch (err) {
            console.error('Signup error:', err);
            setError('Cannot reach server. Is the backend running?');
        } finally {
            setLoading(false);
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
                setError(data.error || 'Google signup failed');
            }
        } catch (err) {
            console.error('Google signup error:', err);
            setError('Cannot reach server. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', minHeight: '80vh', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
                <h1 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>Create Account</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Join Socia and discover the latest events</p>
            </div>

            <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {error && <div style={{ backgroundColor: '#fc5555', color: 'white', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>{error}</div>}
                {success && <div style={{ backgroundColor: '#48bb78', color: 'white', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>{success}</div>}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Full Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" required
                        style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', outline: 'none' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required
                        style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', outline: 'none' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password (min 6 chars)" required minLength={6}
                        style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)', outline: 'none' }} />
                </div>

                <button type="submit" disabled={loading || !!success}
                    style={{ padding: '14px', borderRadius: '24px', backgroundColor: 'var(--primary-orange)', color: 'white', border: 'none', fontWeight: 'bold', marginTop: '8px', cursor: (loading || success) ? 'not-allowed' : 'pointer', opacity: (loading || success) ? 0.7 : 1, fontFamily: 'var(--font-family)' }}>
                    {loading ? 'Creating account...' : 'Sign Up'}
                </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '4px 0' }}>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>OR</span>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => setError('Google Sign-In failed. Make sure localhost:5174 is added to your Google OAuth origins.')}
                    useOneTap={false}
                    shape="circle"
                    text="signin_with"
                />
            </div>

            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
                Already have an account? <span onClick={() => setActiveTab('Login')} style={{ color: 'var(--primary-orange)', fontWeight: 'bold', cursor: 'pointer' }}>Log In</span>
            </div>
        </div>
    );
}

export default Signup;
