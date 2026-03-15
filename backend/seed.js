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
