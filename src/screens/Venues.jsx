import VenueCard from '../components/VenueCard'

export default function Venues() {
    return (
        <div style={{ backgroundColor: 'var(--bg-light)', minHeight: '100%', paddingBottom: '80px' }}>
            <div style={{ backgroundColor: 'var(--light-green)', padding: '24px 20px', textAlign: 'center' }}>
                <h2 className="text-dark font-bold text-lg mb-2">Find Your Perfect Venue</h2>
                <p className="text-sm text-gray">Browse top clubs, bars, and lounges for your next social.</p>
            </div>

            <div style={{ padding: '20px' }}>
                <h1 className="font-bold text-xl mb-4 text-center">Top Venues</h1>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                    <VenueCard
                        name="Phoenix Bar PIK"
                        capacity="155"
                        imageUrl="https://images.unsplash.com/photo-1543007630-9710e4a00a20?q=80&w=800&auto=format&fit=crop"
                    />
                    <VenueCard
                        name="Colosseum Jakarta"
                        capacity="800"
                        imageUrl="https://images.unsplash.com/photo-1574391884720-bbc3740c59d1?q=80&w=800&auto=format&fit=crop"
                    />
                    <VenueCard
                        name="Dragonfly"
                        capacity="400"
                        imageUrl="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=800&auto=format&fit=crop"
                    />
                    <VenueCard
                        name="Lucy in the Sky"
                        capacity="250"
                        imageUrl="https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=800&auto=format&fit=crop"
                    />
                </div>
            </div>
        </div>
    )
}
