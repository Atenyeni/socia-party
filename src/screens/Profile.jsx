import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api'

const AVATAR_COLORS = [
    '#FF6B00', '#3A6BE0', '#2EAF72', '#E040FB', '#FF4081', '#00BCD4',
    '#FF9800', '#8BC34A', '#F44336', '#9C27B0'
]

export default function Profile({ setActiveTab, profile, setProfile, meets }) {
    const { updateUser, logout } = useAuth()
    const [editMode, setEditMode] = useState(false)
    const [draft, setDraft] = useState({ ...profile })
    const [showColorPicker, setShowColorPicker] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const fileInputRef = useRef(null)

    const myHostedCount = meets?.filter(m => m.hostName === profile.name).length || 0

    const stats = [
        { value: myHostedCount, label: 'Hosted' },
        { value: '5', label: 'Events' },
        { value: '3', label: 'Groups' },
    ]

    const menuItems = [
        { icon: '🎟️', label: 'My Events', sub: 'Events you joined or organized', action: 'MyEvents' },
        { icon: '👥', label: 'My Meets', sub: 'Social meets you hosted or joined', action: 'MyMeets' },
        { icon: '⚙️', label: 'Settings', sub: 'Notifications, privacy & more', action: null },
    ]

    const handleSave = async () => {
        setIsSaving(true)
        try {
            // Derive initial from name
            const initial = (draft.name || '').trim().charAt(0).toUpperCase() || 'U'
            const dataToSave = { ...draft, avatarInitial: initial }
            
            // Save to backend
            const response = await api.put('/auth/profile', dataToSave)
            
            // Update local profile state
            setProfile(response)
            updateUser(response) // Update global context
            
            setEditMode(false)
            setShowColorPicker(false)
        } catch (error) {
            console.error("Failed to update profile", error)
            alert("Failed to save changes. Please try again.")
        } finally {
            setIsSaving(false)
        }
    }

    const handleCancel = () => {
        setDraft({ ...profile })
        setEditMode(false)
        setShowColorPicker(false)
    }

    const handlePhotoUpload = (e) => {
        const file = e.target.files[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = (ev) => setDraft(d => ({ ...d, photoUrl: ev.target.result }))
        reader.readAsDataURL(file)
    }

    const avatarInitial = (editMode ? (draft.name||'') : (profile.name||'')).trim().charAt(0).toUpperCase() || 'U'
    const avatarColor = editMode ? draft.avatarColor : profile.avatarColor
    const photoUrl = editMode ? draft.photoUrl : profile.photoUrl

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '90px' }}>

            {/* Header banner */}
            <div style={{
                background: 'linear-gradient(135deg, #1A1A1A 0%, #0E0E0E 100%)',
                padding: '20px 20px 50px',
                borderBottom: '1px solid var(--border-color)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
            }}>
                <h2 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: 700 }}>My Profile</h2>
                {!editMode && (
                    <button
                        onClick={() => { setDraft({ ...profile }); setEditMode(true) }}
                        style={{
                            background: 'none', border: '1px solid var(--border-bright)',
                            borderRadius: 'var(--border-radius-full)', padding: '6px 16px',
                            fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                            color: 'var(--text-secondary)', fontFamily: 'var(--font-family)'
                        }}
                    >Edit Profile</button>
                )}
            </div>

            {/* ── AVATAR CARD ── */}
            <div style={{
                margin: '0 16px', marginTop: '-36px',
                backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-lg)', padding: '20px',
                display: 'flex', alignItems: 'center', gap: '16px'
            }}>
                {/* Avatar with optional upload overlay */}
                <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div style={{
                        width: 72, height: 72, borderRadius: '50%',
                        background: photoUrl ? 'transparent' : `linear-gradient(135deg, ${avatarColor}, #ff9900)`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.8rem', fontWeight: 800, color: 'white',
                        boxShadow: `0 4px 16px ${avatarColor}55`,
                        overflow: 'hidden', position: 'relative'
                    }}>
                        {photoUrl
                            ? <img src={photoUrl} alt="profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : avatarInitial
                        }
                    </div>
                    {editMode && (
                        <>
                            <button
                                onClick={() => fileInputRef.current.click()}
                                style={{
                                    position: 'absolute', bottom: 0, right: 0,
                                    width: 24, height: 24, borderRadius: '50%',
                                    backgroundColor: 'var(--primary-orange)', border: '2px solid var(--bg-card)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', fontSize: '0.7rem', color: 'white'
                                }}
                            >📷</button>
                            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoUpload} />
                        </>
                    )}
                </div>

                {/* Name / username */}
                {editMode ? (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <input
                            value={draft.name}
                            onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
                            placeholder="Display name"
                            maxLength={32}
                            style={{
                                width: '100%', padding: '8px 12px',
                                fontSize: '0.95rem', fontWeight: 700,
                                backgroundColor: 'var(--bg-card-2)',
                                border: '1px solid var(--primary-orange)',
                                borderRadius: 'var(--border-radius-sm)',
                                color: 'var(--text-primary)', fontFamily: 'var(--font-family)'
                            }}
                        />
                        <input
                            value={draft.username || ''}
                            onChange={e => setDraft(d => ({ ...d, username: e.target.value.replace(/[^a-z0-9_]/gi, '').toLowerCase() }))}
                            placeholder="username"
                            maxLength={20}
                            style={{
                                width: '100%', padding: '7px 12px',
                                fontSize: '0.82rem',
                                backgroundColor: 'var(--bg-card-2)',
                                border: '1px solid var(--border-color)',
                                borderRadius: 'var(--border-radius-sm)',
                                color: 'var(--text-secondary)', fontFamily: 'var(--font-family)'
                            }}
                        />
                    </div>
                ) : (
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{profile.name}</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '2px' }}>@{profile.username}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px', alignItems: 'center' }}>
                            <div style={{
                                display: 'inline-flex', alignItems: 'center', gap: '4px',
                                backgroundColor: 'var(--primary-orange-dim)', color: 'var(--primary-orange)',
                                fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px',
                                borderRadius: 'var(--border-radius-full)',
                                border: '1px solid rgba(255,107,0,0.3)'
                            }}>⚡ Member</div>
                            {profile.gender && (
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center',
                                    backgroundColor: 'var(--bg-card-2)', color: 'var(--text-secondary)',
                                    fontSize: '0.7rem', fontWeight: 600, padding: '3px 10px',
                                    borderRadius: 'var(--border-radius-full)',
                                    border: '1px solid var(--border-color)'
                                }}>{profile.gender === 'Male' ? '♂' : profile.gender === 'Female' ? '♀' : '⚧'} {profile.gender}</div>
                            )}
                            {profile.age && (
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center',
                                    backgroundColor: 'var(--bg-card-2)', color: 'var(--text-secondary)',
                                    fontSize: '0.7rem', fontWeight: 600, padding: '3px 10px',
                                    borderRadius: 'var(--border-radius-full)',
                                    border: '1px solid var(--border-color)'
                                }}>🎂 {profile.age} y/o</div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* ── EDIT PANEL ── */}
            {editMode && (
                <div style={{
                    margin: '12px 16px 0',
                    backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-lg)', overflow: 'hidden'
                }}>
                    {/* Bio */}
                    <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)' }}>
                        <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>BIO</label>
                        <textarea
                            value={draft.bio || ''}
                            onChange={e => setDraft(d => ({ ...d, bio: e.target.value }))}
                            placeholder="Write something about yourself..."
                            maxLength={120}
                            rows={3}
                            style={{
                                width: '100%', padding: '10px 12px',
                                fontSize: '0.85rem', resize: 'none',
                                backgroundColor: 'var(--bg-card-2)',
                                border: '1px solid var(--border-color)',
                                borderRadius: 'var(--border-radius-sm)',
                                color: 'var(--text-primary)', fontFamily: 'var(--font-family)',
                                lineHeight: 1.5, boxSizing: 'border-box'
                            }}
                        />
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '4px' }}>{(draft.bio || '').length}/120</div>
                    </div>

                    {/* Gender & Age */}
                    <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '12px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>GENDER</label>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {['Male', 'Female', 'Other'].map(g => (
                                    <button
                                        key={g}
                                        type="button"
                                        onClick={() => setDraft(d => ({ ...d, gender: d.gender === g ? '' : g }))}
                                        style={{
                                            flex: 1, padding: '8px 4px', fontSize: '0.75rem', fontWeight: 700,
                                            borderRadius: 'var(--border-radius-sm)', cursor: 'pointer',
                                            fontFamily: 'var(--font-family)', transition: 'all 0.15s ease',
                                            backgroundColor: draft.gender === g ? 'var(--primary-orange)' : 'var(--bg-card-2)',
                                            color: draft.gender === g ? 'white' : 'var(--text-secondary)',
                                            border: draft.gender === g ? 'none' : '1px solid var(--border-color)',
                                            boxShadow: draft.gender === g ? 'var(--shadow-orange)' : 'none'
                                        }}
                                    >{g}</button>
                                ))}
                            </div>
                        </div>
                        <div style={{ width: '80px' }}>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>AGE</label>
                            <input
                                type="number"
                                min="13" max="99"
                                value={draft.age || ''}
                                onChange={e => setDraft(d => ({ ...d, age: e.target.value }))}
                                placeholder="—"
                                style={{
                                    width: '100%', padding: '8px 10px', fontSize: '0.95rem', fontWeight: 700,
                                    backgroundColor: 'var(--bg-card-2)', border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--border-radius-sm)', color: 'var(--text-primary)',
                                    fontFamily: 'var(--font-family)', textAlign: 'center', boxSizing: 'border-box'
                                }}
                            />
                        </div>
                    </div>

                    {/* Avatar color picker */}
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>AVATAR COLOR</label>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                            {AVATAR_COLORS.map(color => (
                                <button
                                    key={color}
                                    onClick={() => setDraft(d => ({ ...d, avatarColor: color, photoUrl: null }))}
                                    style={{
                                        width: 32, height: 32, borderRadius: '50%',
                                        backgroundColor: color, border: 'none',
                                        cursor: 'pointer',
                                        outline: draft.avatarColor === color && !draft.photoUrl ? `3px solid ${color}` : 'none',
                                        outlineOffset: '2px',
                                        boxShadow: draft.avatarColor === color && !draft.photoUrl ? `0 0 0 2px var(--bg-card)` : 'none',
                                        transform: draft.avatarColor === color && !draft.photoUrl ? 'scale(1.15)' : 'scale(1)',
                                        transition: 'all 0.15s ease'
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Remove photo */}
                    {draft.photoUrl && (
                        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
                            <button
                                onClick={() => setDraft(d => ({ ...d, photoUrl: null }))}
                                style={{
                                    fontSize: '0.8rem', fontWeight: 600, color: '#f87171',
                                    background: 'none', border: 'none', cursor: 'pointer',
                                    fontFamily: 'var(--font-family)', padding: 0
                                }}
                            >🗑 Remove profile photo</button>
                        </div>
                    )}

                    {/* Save / Cancel */}
                    <div style={{ padding: '14px 16px', display: 'flex', gap: '10px' }}>
                        <button
                            onClick={handleCancel}
                            style={{
                                flex: 1, padding: '11px',
                                backgroundColor: 'transparent', border: '1px solid var(--border-color)',
                                borderRadius: 'var(--border-radius-md)', color: 'var(--text-secondary)',
                                fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)'
                            }}
                        >Cancel</button>
                        <button
                            onClick={handleSave}
                            disabled={!(draft.name || '').trim() || isSaving}
                            style={{
                                flex: 2, padding: '11px',
                                backgroundColor: (draft.name || '').trim() && !isSaving ? 'var(--primary-orange)' : 'var(--bg-card-3)',
                                border: 'none', borderRadius: 'var(--border-radius-md)',
                                color: (draft.name || '').trim() && !isSaving ? 'white' : 'var(--text-muted)',
                                fontSize: '0.88rem', fontWeight: 700,
                                cursor: (draft.name || '').trim() && !isSaving ? 'pointer' : 'not-allowed',
                                fontFamily: 'var(--font-family)',
                                boxShadow: (draft.name || '').trim() && !isSaving ? 'var(--shadow-orange)' : 'none'
                            }}
                        >{isSaving ? 'Saving...' : 'Save Changes'}</button>
                    </div>
                </div>
            )}

            {/* Bio display (when not editing) */}
            {!editMode && profile.bio && (
                <div style={{ margin: '12px 16px 0', padding: '12px 16px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>BIO</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{profile.bio}</div>
                </div>
            )}

            {/* Stats Row */}
            <div style={{
                display: 'flex', margin: '12px 16px 0',
                backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-md)', overflow: 'hidden'
            }}>
                {stats.map((stat, i) => (
                    <div key={stat.label} style={{
                        flex: 1, padding: '14px 8px', textAlign: 'center',
                        borderRight: i < stats.length - 1 ? '1px solid var(--border-color)' : 'none'
                    }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary-orange)' }}>{stat.value}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '3px' }}>{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Menu Items */}
            <div style={{
                margin: '12px 16px',
                backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-md)', overflow: 'hidden'
            }}>
                {menuItems.map((item, i) => (
                    <button
                        key={item.label}
                        onClick={() => {
                            if (item.action) {
                                setActiveTab(item.action)
                            } else {
                                alert('Feature coming soon!')
                            }
                        }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '14px',
                            width: '100%', padding: '14px 16px',
                            background: 'none', border: 'none',
                            borderBottom: i < menuItems.length - 1 ? '1px solid var(--border-color)' : 'none',
                            cursor: 'pointer', textAlign: 'left',
                            fontFamily: 'var(--font-family)', transition: 'background 0.15s ease'
                        }}
                        onMouseDown={e => e.currentTarget.style.backgroundColor = 'var(--bg-card-2)'}
                        onMouseUp={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        <span style={{ fontSize: '1.2rem', width: '26px', textAlign: 'center' }}>{item.icon}</span>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{item.label}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{item.sub}</div>
                        </div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>›</span>
                    </button>
                ))}
            </div>

            {/* Log Out */}
            <div style={{ padding: '0 16px 20px' }}>
                <button 
                    onClick={() => {
                        logout();
                        setActiveTab('Login');
                    }}
                    style={{
                        width: '100%', padding: '14px',
                        backgroundColor: 'transparent',
                        border: '1.5px solid rgba(220,38,38,0.4)',
                        borderRadius: 'var(--border-radius-md)',
                        color: '#f87171', fontWeight: 700, fontSize: '0.9rem',
                        cursor: 'pointer', fontFamily: 'var(--font-family)'
                    }}
                >Log Out</button>
            </div>
        </div>
    )
}
