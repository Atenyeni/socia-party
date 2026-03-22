import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api'

function EOLogo({ eo, size = 56 }) {
    const imageUrl = eo.imageUrl || eo.logoUrl;
    if (imageUrl) {
        return (
            <div style={{ width: size, height: size, borderRadius: size * 0.22, overflow: 'hidden', flexShrink: 0, border: '2px solid var(--border-color)' }}>
                <img src={imageUrl} alt={eo.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
        )
    }

    const initials = eo.name ? eo.name.substring(0, 2).toUpperCase() : 'EO';
    return (
        <div style={{
            width: size, height: size, borderRadius: size * 0.22,
            background: 'linear-gradient(135deg, #FF6B00 0%, #b83200 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: size * 0.3, fontWeight: 900, color: 'white',
            border: '2px solid rgba(255,107,0,0.3)', flexShrink: 0,
            fontFamily: 'var(--font-family)',
        }}>
            {initials}
        </div>
    )
}

export default function Communities({ setActiveTab, setSelectedEO, communities, setCommunities }) {
    const { currentUser } = useAuth()
    const [search, setSearch] = useState('')
    const [showCreate, setShowCreate] = useState(false)
    const [newCommunityName, setNewCommunityName] = useState('')
    const [newCommunityBio, setNewCommunityBio] = useState('')
    const [logoUrl, setLogoUrl] = useState(null)
    const [createLoading, setCreateLoading] = useState(false)
    const [createError, setCreateError] = useState('')
    const logoRef = useRef(null)

    const filtered = (communities || []).filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.description || '').toLowerCase().includes(search.toLowerCase())
    )

    const handleImageUpload = (e) => {
        const file = e.target.files[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = ev => setLogoUrl(ev.target.result)
        reader.readAsDataURL(file)
    }

    const handleCreateCommunity = async (e) => {
        e.preventDefault()
        if (!newCommunityName.trim()) return
        if (currentUser?.role !== 'EO') {
            setCreateError('Hanya EO yang bisa membuat community. Upgrade ke EO terlebih dahulu.')
            return
        }
        setCreateLoading(true)
        setCreateError('')

        try {
            const { data: newCommunity } = await api.post('/communities', {
                name: newCommunityName,
                description: newCommunityBio.trim() || undefined,
                imageUrl: logoUrl || undefined,
            })

            setCommunities(prev => [newCommunity, ...prev])
            setShowCreate(false)
            setNewCommunityName('')
            setNewCommunityBio('')
            setLogoUrl(null)
        } catch (err) {
            setCreateError(err.message || 'Gagal membuat community')
        } finally {
            setCreateLoading(false)
        }
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-base)', minHeight: '100%', paddingBottom: '100px' }}>
            {/* Header */}
            <div style={{ padding: '20px 16px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-primary)' }}>Communities</h1>
                    {currentUser?.role === 'EO' && (
                        <button onClick={() => setShowCreate(!showCreate)} style={{ padding: '6px 14px', backgroundColor: 'var(--primary-orange)', border: 'none', borderRadius: 'var(--border-radius-full)', color: 'white', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>
                            + New
                        </button>
                    )}
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Follow your favourite Event Organizers
                </p>

                {showCreate && (
                    <form onSubmit={handleCreateCommunity} style={{ marginBottom: '20px', padding: '16px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>Create New Community</div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '16px' }}>
                            <div onClick={() => logoRef.current?.click()} style={{ width: 80, height: 80, borderRadius: 16, border: '2px dashed var(--border-color)', cursor: 'pointer', backgroundImage: logoUrl ? `url(${logoUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 6, backgroundColor: logoUrl ? 'transparent' : 'var(--bg-base)' }}>
                                {!logoUrl && <><span style={{ fontSize: '1.4rem' }}>📷</span><span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Logo</span></>}
                            </div>
                            <input ref={logoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                        </div>

                        <input autoFocus required value={newCommunityName} onChange={e => setNewCommunityName(e.target.value)} placeholder="Community Name"
                            style={{ width: '100%', padding: '10px 14px', marginBottom: '12px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', color: 'var(--text-primary)', fontSize: '0.88rem', fontFamily: 'var(--font-family)', boxSizing: 'border-box' }} />
                        <textarea value={newCommunityBio} onChange={e => setNewCommunityBio(e.target.value)} placeholder="Description (Optional)" rows={3}
                            style={{ width: '100%', padding: '10px 14px', marginBottom: '12px', backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', color: 'var(--text-primary)', fontSize: '0.88rem', fontFamily: 'var(--font-family)', boxSizing: 'border-box', resize: 'vertical' }} />

                        {createError && <div style={{ color: '#fc8181', fontSize: '0.82rem', marginBottom: '10px' }}>{createError}</div>}

                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button type="submit" disabled={createLoading} style={{ flex: 1, padding: '8px', backgroundColor: 'var(--primary-orange)', border: 'none', borderRadius: 'var(--border-radius-full)', color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>
                                {createLoading ? 'Creating...' : 'Create'}
                            </button>
                            <button type="button" onClick={() => setShowCreate(false)} style={{ flex: 1, padding: '8px', backgroundColor: 'transparent', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-full)', color: 'var(--text-muted)', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family)' }}>
                                Cancel
                            </button>
                        </div>
                    </form>
                )}

                {/* Search */}
                <div style={{ position: 'relative', marginBottom: '20px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}>
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search communities..."
                        style={{ width: '100%', padding: '11px 14px 11px 40px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-full)', color: 'var(--text-primary)', fontSize: '0.88rem', fontFamily: 'var(--font-family)', boxSizing: 'border-box' }} />
                </div>

                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
                    {filtered.length} Communities
                </div>
            </div>

            {/* Community Cards */}
            <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🏘️</div>
                        <div style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>No communities yet</div>
                        {currentUser?.role === 'EO' && <div style={{ fontSize: '0.82rem', marginTop: '8px' }}>Create the first one!</div>}
                        {currentUser?.role !== 'EO' && <div style={{ fontSize: '0.82rem', marginTop: '8px' }}>Communities created by EOs will appear here.</div>}
                    </div>
                )}
                {filtered.map(c => (
                    <div key={c.id} onClick={() => { setSelectedEO(c); setActiveTab('EODetail') }}
                        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-lg)', overflow: 'hidden', cursor: 'pointer', transition: 'border-color 0.2s' }}>
                        <div style={{ padding: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                                <EOLogo eo={c} size={48} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>{c.name}</div>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--primary-orange)', fontWeight: 600 }}>by {c.ownerName || 'EO'}</div>
                                </div>
                            </div>
                            {c.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '10px' }}>{c.description}</div>}
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>{(c.memberCount || 0).toLocaleString('id-ID')}</div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>Members</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
