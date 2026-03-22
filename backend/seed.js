const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding...');

    // Clean up existing venues
    await prisma.venue.deleteMany({});

    // Seed Venues
    const venues = [
        {
            name: "The Colosseum Club",
            capacity: 2000,
            imageUrl: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=800&q=80"
        },
        {
            name: "Savaya Bali",
            capacity: 1500,
            imageUrl: "https://images.unsplash.com/photo-1544784795-c54d24f0c978?w=800&q=80"
        },
        {
            name: "Dragonfly Jakarta",
            capacity: 800,
            imageUrl: "https://images.unsplash.com/photo-1574395679905-2d93e80d4bd2?w=800&q=80"
        },
        {
            name: "W Bali - Seminyak",
            capacity: 1000,
            imageUrl: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&q=80"
        }
    ];

    for (const v of venues) {
        const venue = await prisma.venue.create({
            data: v,
        });
        console.log(`Created venue with id: ${venue.id}`);
    }

    // Seed EO User
    const eoUser = await prisma.user.upsert({
        where: { email: 'eo@party.com' },
        update: {},
        create: {
            name: "Sinsuela Entertainment",
            email: "eo@party.com",
            password: "password123",
            role: "EO",
            isEmailVerified: true
        }
    });
    console.log(`Created EO: ${eoUser.email}`);

    // Seed Events
    const mainVenueId = await prisma.venue.findFirst({ where: { name: "The Colosseum Club" } });
    if (mainVenueId) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(22, 0, 0, 0);

        const event = await prisma.event.create({
            data: {
                title: "Saturday Night Fever",
                date: tomorrow,
                eoId: eoUser.id,
                venueId: mainVenueId.id,
                tables: {
                    create: [
                        { name: "Early Bird Ticket", price: 150000, capacity: 1 },
                        { name: "VIP Table (8 Pax)", price: 5000000, capacity: 8 }
                    ]
                }
            }
        });
        console.log(`Created event: ${event.title}`);
    }

    console.log('Seeding finished.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
