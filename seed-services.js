const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Game = require('./models/Game');
const Service = require('./models/Service');

const DATA = [
    {
        gameSlug: 'wow',
        services: [
            { title: 'Mythic+ Keystone Master', category: 'Dungeon', price: 99.99, deliveryTimeText: '1-3 Days', isFeatured: true },
            { title: 'Amirdrassil Heroic Full Clear', category: 'Raid', price: 149.00, deliveryTimeText: 'Today', isFeatured: true },
            { title: 'Dragonflight Powerleveling 60-70', category: 'Leveling', price: 45.00, deliveryTimeText: '12-24 Hours' },
            { title: 'Gladiator Rank 2400+', category: 'PvP', price: 850.00, deliveryTimeText: '7-14 Days' }
        ]
    },
    {
        gameSlug: 'call-of-duty',
        services: [
            { title: 'Interstellar Camo Unlock', category: 'Camo', price: 349.00, deliveryTimeText: '5-7 Days', isFeatured: true },
            { title: 'Warzone Wins Boost', category: 'Wins', price: 10.00, deliveryTimeText: 'Instant' },
            { title: 'Ranked Play Division Boost', category: 'Rank', price: 80.00, deliveryTimeText: '1-2 Days', isFeatured: true },
            { title: 'Full Battle Pass Leveling', category: 'Packs', price: 49.00, deliveryTimeText: '2-3 Days' }
        ]
    },
    {
        gameSlug: 'valorant',
        services: [
            { title: 'Radiant Rank Boost', category: 'Rank', price: 299.00, deliveryTimeText: '3-10 Days', isFeatured: true },
            { title: 'Unrated Wins (5 Wins)', category: 'Wins', price: 25.00, deliveryTimeText: 'Fast' },
            { title: 'Placement matches (5/5 Wins)', category: 'Rank', price: 40.00, deliveryTimeText: 'Today', isFeatured: true },
            { title: 'Pro Coaching Session', category: 'Coaching', price: 35.00, deliveryTimeText: 'Hourly' }
        ]
    },
    {
        gameSlug: 'gta-v',
        services: [
            { title: '100 Million Cash Pack', category: 'Gold', price: 49.00, deliveryTimeText: 'Instant', isFeatured: true },
            { title: 'Rank 1-500 Leveling', category: 'Packs', price: 79.00, deliveryTimeText: '1-2 Days' },
            { title: 'All Heists Unlock & Clear', category: 'Misc', price: 120.00, deliveryTimeText: '2 Days' },
            { title: 'Modded Outfit Package', category: 'Misc', price: 30.00, deliveryTimeText: 'Today', isFeatured: true }
        ]
    },
    {
        gameSlug: 'fc-24',
        services: [
            { title: 'FUT Champions 20-0 Rank 1', category: 'Packs', price: 150.00, deliveryTimeText: 'Weekend', isFeatured: true },
            { title: 'Division Rivals Elite Boost', category: 'Rank', price: 60.00, deliveryTimeText: '2-3 Days' },
            { title: '1 Million Coins Safe Transfer', category: 'Gold', price: 85.00, deliveryTimeText: 'Fast' },
            { title: 'Squad Battles Top 200', category: 'Misc', price: 90.00, deliveryTimeText: 'Weekly', isFeatured: true }
        ]
    }
];

async function seed() {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);
        console.log('Connected to Database...');

        for (const item of DATA) {
            const game = await Game.findOne({ slug: item.gameSlug });
            if (!game) {
                console.log(`Skipping ${item.gameSlug} - Game not found`);
                continue;
            }

            console.log(`Seeding ${item.services.length} services for ${game.name}...`);

            for (const s of item.services) {
                const serviceData = {
                    category: s.category,
                    categorySlug: s.category.toLowerCase(),
                    serviceType: 'boosting',
                    gameId: game._id,
                    shortDescription: `Professional ${s.title} for ${game.name}. Fast delivery and safety guaranteed.`,
                    description: `Experience the best ${s.title} service for ${game.name}. Our pro players are ready to help you achieve your goals quickly and securely. No cheats, no hacks, just pure skill and dedication.`,
                    deliveryTime: s.deliveryTimeText.includes('Days') ? parseInt(s.deliveryTimeText) * 24 : 24,
                    pricing: {
                        type: 'fixed',
                        basePrice: s.price
                    },
                    status: 'active',
                    isActive: true,
                    popularityScore: Math.floor(Math.random() * 1000)
                };

                try {
                    const exists = await Service.findOne({ title: s.title, gameId: game._id });
                    if (!exists) {
                        await Service.create(serviceData);
                        console.log(`  - Created: ${s.title}`);
                    } else {
                        console.log(`  - Exists: ${s.title}`);
                    }
                } catch (createErr) {
                    console.error(`  - Failed to create ${s.title}:`, createErr.message);
                    if (createErr.errors) {
                        Object.keys(createErr.errors).forEach(key => {
                            console.error(`    Field "${key}" error: ${createErr.errors[key].message}`);
                        });
                    }
                }
            }
        }

        console.log('Seeding completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seed();
