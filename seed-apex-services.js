/**
 * Seed Apex Legends services quickly
 */

require('dotenv').config();
const mongoose = require('mongoose');
const slugify = require('slugify');

const Game = require('./models/Game');
const Category = require('./models/Category');
const Service = require('./models/Service');

const apexCategories = [
    { name: 'Rank Boosting', slug: 'rank-boosting', icon: 'trophy', sortOrder: 1, isFeatured: true },
    { name: 'Powerleveling', slug: 'powerleveling', icon: 'zap', sortOrder: 2, isFeatured: true },
    { name: 'Apex Packs', slug: 'apex-packs', icon: 'package', sortOrder: 3, isFeatured: false },
    { name: 'Account Leveling', slug: 'account-leveling', icon: 'user', sortOrder: 4, isFeatured: false },
    { name: 'Pro Coaching', slug: 'apex-coaching', icon: 'users', sortOrder: 5, isFeatured: false }
];

const apexServices = [
    {
        title: 'Diamond Rank Boost',
        category: 'Rank Boosting',
        shortDescription: 'Reach Diamond rank with professional players',
        description: 'Push your rank to Diamond with our expert carries. We guarantee results.',
        features: ['Diamond rank achieved', 'Solo or duo queue', 'Win-focused play', 'Seasonal rewards', '24/7 support'],
        pricing: { type: 'fixed', basePrice: 89 },
        deliveryTime: 2,
        deliveryTimeText: '1-3 Days',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 1250,
        rating: 4.8
    },
    {
        title: 'Master Rank Push',
        category: 'Rank Boosting',
        shortDescription: 'Push to Master rank',
        description: 'Reach the prestigious Master rank with our elite team.',
        features: ['Master rank achieved', 'Top 500 players', 'Live stream option', 'Custom scheduling', 'Best success rate'],
        pricing: { type: 'fixed', basePrice: 249 },
        deliveryTime: 5,
        deliveryTimeText: '3-7 Days',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 580,
        rating: 4.9
    },
    {
        title: 'Platinum Pack',
        category: 'Rank Boosting',
        shortDescription: 'Get to Platinum from any rank',
        description: 'Perfect for players wanting Platinum rewards and access.',
        features: ['Platinum tier reached', 'All maps included', 'Team or solo', 'Fast completion', 'Achievement unlocked'],
        pricing: { type: 'fixed', basePrice: 49 },
        deliveryTime: 1,
        deliveryTimeText: '1-2 Days',
        is_hot_offer: true,
        isFeatured: false,
        orders_count: 2100,
        rating: 4.7
    },
    {
        title: '500 Apex Packs',
        category: 'Apex Packs',
        shortDescription: '500 Apex Packs for maximum rewards',
        description: 'Get 500 Apex Packs to unlock legendary items and cosmetics.',
        features: ['500 packs delivered', 'Guaranteed legendaries', 'All items included', 'Instant delivery', 'Best value'],
        pricing: { type: 'quantity', min_value: 100, max_value: 500, price_per_unit: 0.15 },
        deliveryTime: 0,
        deliveryTimeText: 'Instant',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 890,
        rating: 4.8
    },
    {
        title: '1000 Apex Packs',
        category: 'Apex Packs',
        shortDescription: '1000 Apex Packs - Ultimate pack opening',
        description: 'Massive pack opening for the ultimate Apex experience.',
        features: ['1000 packs', 'Multiple legendaries', 'Heirloom shards possible', 'Video proof', 'Instant'],
        pricing: { type: 'quantity', min_value: 500, max_value: 1000, price_per_unit: 0.12 },
        deliveryTime: 0,
        deliveryTimeText: 'Instant',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 420,
        rating: 4.9
    },
    {
        title: 'Account Level 500',
        category: 'Account Leveling',
        shortDescription: 'Fast account leveling to level 500',
        description: 'Get your account to level 500 quickly for all rewards.',
        features: ['Level 500 achieved', 'All battle pass XP', 'Unlock all items', 'Secure method', 'Fast delivery'],
        pricing: { type: 'fixed', basePrice: 129 },
        deliveryTime: 3,
        deliveryTimeText: '2-4 Days',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 650,
        rating: 4.6
    },
    {
        title: '1-Hour Pro Coaching',
        category: 'Pro Coaching',
        shortDescription: '1 hour of expert coaching',
        description: 'Learn from top players with personalized coaching session.',
        features: ['1 hour session', 'Voice chat', 'Replay analysis', 'Custom tips', 'Recorded session'],
        pricing: { type: 'hourly', pricePerUnit: 40 },
        deliveryTime: 0,
        deliveryTimeText: 'Schedule',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 320,
        rating: 5.0
    },
    {
        title: 'Win Boost 10 Wins',
        category: 'Rank Boosting',
        shortDescription: '10 wins to boost your rank',
        description: 'Get 10 wins quickly to improve your ranking and gains.',
        features: ['10 wins', 'Any mode', 'Fast delivery', 'High win rate', 'Season progress'],
        pricing: { type: 'fixed', basePrice: 35 },
        deliveryTime: 1,
        deliveryTimeText: '1 Day',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 780,
        rating: 4.7
    }
];

async function seed() {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);
        console.log('✓ Connected to MongoDB');

        // Find Apex Legends game
        const game = await Game.findOne({ slug: 'apex-legends' });
        if (!game) {
            console.log('Apex Legends game not found!');
            process.exit(1);
        }
        console.log(`✓ Found game: ${game.name}`);

        // Clear old categories and services
        await Category.deleteMany({ gameId: game._id });
        await Service.deleteMany({ gameId: game._id });
        console.log('✓ Cleared old data');

        // Create categories
        const categoryMap = {};
        for (const cat of apexCategories) {
            const category = await Category.create({
                gameId: game._id,
                name: cat.name,
                slug: cat.slug,
                icon: cat.icon,
                sortOrder: cat.sortOrder,
                isFeatured: cat.isFeatured,
                isActive: true
            });
            categoryMap[cat.name] = category._id;
            console.log(`✓ Created category: ${cat.name}`);
        }

        // Create services
        for (const service of apexServices) {
            const categoryId = categoryMap[service.category];
            let finalPrice = service.pricing.basePrice || 0;

            await Service.create({
                title: service.title,
                slug: slugify(service.title, { lower: true, strict: true }),
                shortDescription: service.shortDescription,
                description: service.description,
                gameId: game._id,
                categoryId: categoryId,
                categorySlug: service.category.toLowerCase().replace(/[^a-z0-9]/g, '-'),
                serviceType: 'boosting',
                pricing: {
                    type: service.pricing.type === 'hourly' ? 'hourly' : (service.pricing.type === 'quantity' ? 'quantity' : 'fixed'),
                    basePrice: service.pricing.basePrice || 0,
                    pricePerUnit: service.pricing.pricePerUnit || 0,
                    minPrice: service.pricing.min_value || 0,
                    maxPrice: service.pricing.max_value || 0,
                    discountPercent: 0
                },
                pricingRules: {
                    type: service.pricing.type === 'quantity' ? 'quantity' : 'fixed',
                    basePrice: service.pricing.basePrice || 0,
                    min_value: service.pricing.min_value || null,
                    max_value: service.pricing.max_value || null,
                    price_per_unit: service.pricing.price_per_unit || null,
                    discount_percentage: 0
                },
                price: finalPrice,
                deliveryTime: service.deliveryTime,
                deliveryTimeText: service.deliveryTimeText,
                features: service.features,
                isActive: true,
                status: 'active',
                is_hot_offer: service.is_hot_offer || false,
                isFeatured: service.isFeatured || false,
                orders_count: service.orders_count || Math.floor(Math.random() * 500),
                rating: service.rating || 4.5,
                reviewsCount: Math.floor((service.orders_count || 100) * 0.3),
                popularityScore: service.orders_count || Math.floor(Math.random() * 500),
                displayOrder: apexServices.indexOf(service)
            });
            console.log(`✓ Created service: ${service.title}`);
        }

        console.log('\n🎉 Apex Legends services seeded!');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

seed();
