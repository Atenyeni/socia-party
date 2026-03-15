import EventPosterCard from '../components/EventPosterCard'
import SocialCard from '../components/SocialCard'
import VenueCard from '../components/VenueCard'

export default function Home({ setActiveTab }) {
    return (
        <div style={{ paddingBottom: '80px', backgroundColor: 'var(--bg-base)' }}>

            {/* Hero Section */}
            <div style={{
                height: '300px',
                backgroundImage: 'url("https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1470&auto=format&fit=crop")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '24px 20px'
            }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', lineHeight: 1.2, marginBottom: '8px' }}>
                        Cari, Gabung,<br />
                        <span style={{ color: 'var(--primary-orange)' }}>Socia!</span>
                    </h1>
                    <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)' }}>
                        Discover the best open tables and parties near you.
                    </p>
                </div>
            </div>

            {/* Featured Events */}
            <div style={{ padding: '24px 16px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>Featured Events</h2>
                    <button
                        onClick={() => setActiveTab('Events')}
                        style={{
                            background: 'none',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-secondary)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            padding: '6px 14px',
                            borderRadius: 'var(--border-radius-full)',
                            cursor: 'pointer',
                            fontFamily: 'var(--font-family)'
                        }}
                    >
                        View All
                    </button>
                </div>
                <div
                    className="flex gap-3 overflow-x-auto hide-scrollbar"
                    style={{ paddingBottom: '16px', scrollSnapType: 'x mandatory' }}
                >
                    <EventPosterCard
                        title="Neon Nights at Colosseum"
                        date="FRI, MAR 7"
                        guests="Sarah, Mike"
                        imageUrl="https://images.unsplash.com/photo-1542282811-943ef1a67742?q=80&w=800&auto=format&fit=crop"
                        onClick={() => setActiveTab('EventDetails')}
                    />
                    <EventPosterCard
                        title="Halloween Pre-Party"
                        date="SAT, MAR 8"
                        guests="Ryu, Chen"
                        imageUrl="https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=800&auto=format&fit=crop"
                        onClick={() => setActiveTab('EventDetails')}
                    />
                </div>
            </div>

            {/* Open Tables */}
            <div style={{ padding: '8px 16px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>Open Tables</h2>
                    <button
                        onClick={() => setActiveTab('Socials')}
                        style={{
                            background: 'none',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-secondary)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            padding: '6px 14px',
                            borderRadius: 'var(--border-radius-full)',
                            cursor: 'pointer',
                            fontFamily: 'var(--font-family)'
                        }}
                    >
                        View All
                    </button>
                </div>
                <SocialCard
                    hostName="Brandon"
                    title="Drink & Talk - Chill Vibes"
                    location="Holywings Gatsu"
                    date="Tonight"
                    time="21:00"
                    currentSlots={8}
                    totalSlots={12}
                    price="200K"
                />
                <SocialCard
                    hostName="Jessica"
                    title="Pre-drinking Session"
                    location="Phoenix Bar PIK"
                    date="Tomorrow"
                    time="20:00"
                    currentSlots={3}
                    totalSlots={6}
                    price="150K"
                />
            </div>

            {/* Top Venues */}
            <div style={{ padding: '8px 16px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>Top Venues</h2>
                    <button
                        onClick={() => setActiveTab('Venues')}
                        style={{
                            background: 'none',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-secondary)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            padding: '6px 14px',
                            borderRadius: 'var(--border-radius-full)',
                            cursor: 'pointer',
                            fontFamily: 'var(--font-family)'
                        }}
                    >
                        View All
                    </button>
                </div>
                <div
                    className="flex gap-3 overflow-x-auto hide-scrollbar"
                    style={{ paddingBottom: '20px', scrollSnapType: 'x mandatory' }}
                >
                    <VenueCard
                        name="Phoenix Bar PIK"
                        capacity="155"
                        imageUrl="https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=800&auto=format&fit=crop"
                        onClick={() => setActiveTab('Venues')}
                    />
                    <VenueCard
                        name="Colosseum Jakarta"
                        capacity="800"
                        imageUrl="https://images.unsplash.com/photo-1574391884720-bbc3740c59d1?q=80&w=800&auto=format&fit=crop"
                        onClick={() => setActiveTab('Venues')}
                    />
                    <VenueCard
                        name="Dragonfly"
                        capacity="400"
                        imageUrl="https://images.unsplash.com/photo-1547637589-f54c34f5d7a4?q=80&w=800&auto=format&fit=crop"
                        onClick={() => setActiveTab('Venues')}
                    />
                </div>
            </div>

        </div>
    )
}
