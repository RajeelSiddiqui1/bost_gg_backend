/**
 * Comprehensive Seed Script for WoW Boost Marketplace
 * Creates: Game, Categories (20), Services (25+), Features, Pricing Rules
 */

require('dotenv').config();
const mongoose = require('mongoose');
const slugify = require('slugify');
const path = require('path');

// Models
const Game = require('./models/Game');
const Category = require('./models/Category');
const Service = require('./models/Service');

// Connect to database
const connectDB = async () => {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);
        console.log('✓ Connected to MongoDB');
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exit(1);
    }
};

// 20 Categories for WoW
const categoriesData = [
    // dungeons
    { name: 'Mythic+ Dungeons', slug: 'mythic-dungeons', icon: 'dungeon', sortOrder: 1, isFeatured: true, is_hot_offer: false },
    { name: 'Dungeon Bundle', slug: 'dungeon-bundle', icon: 'bundle', sortOrder: 2, isFeatured: false, is_hot_offer: false },
    
    // raids
    { name: 'Normal Raids', slug: 'normal-raids', icon: 'raid', sortOrder: 3, isFeatured: true, is_hot_offer: false },
    { name: 'Heroic Raids', slug: 'heroic-raids', icon: 'raid', sortOrder: 4, isFeatured: true, is_hot_offer: true },
    { name: 'Mythic Raids', slug: 'mythic-raids', icon: 'raid', sortOrder: 5, isFeatured: true, is_hot_offer: true },
    { name: 'Raid Tier Sets', slug: 'raid-tier-sets', icon: 'armor', sortOrder: 6, isFeatured: false, is_hot_offer: false },
    
    // pvp
    { name: 'Arena Rating', slug: 'arena-rating', icon: 'pvp', sortOrder: 7, isFeatured: true, is_hot_offer: false },
    { name: 'Battlegrounds', slug: 'battlegrounds', icon: 'pvp', sortOrder: 8, isFeatured: false, is_hot_offer: false },
    { name: 'RBG Rating', slug: 'rbg-rating', icon: 'pvp', sortOrder: 9, isFeatured: false, is_hot_offer: false },
    { name: 'PvP Gear', slug: 'pvp-gear', icon: 'gear', sortOrder: 10, isFeatured: false, is_hot_offer: false },
    
    // leveling
    { name: 'Power Leveling', slug: 'power-leveling', icon: 'level', sortOrder: 11, isFeatured: true, is_hot_offer: true },
    { name: 'Fast Leveling', slug: 'fast-leveling', icon: 'level', sortOrder: 12, isFeatured: false, is_hot_offer: false },
    
    // gold & currency
    { name: 'Gold Farming', slug: 'gold-farming', icon: 'gold', sortOrder: 13, isFeatured: true, is_hot_offer: true },
    { name: 'Dragonflight Trading', slug: 'dragonflight-trading', icon: 'trade', sortOrder: 14, isFeatured: false, is_hot_offer: false },
    
    // reputation
    { name: 'Reputation Farming', slug: 'reputation-farming', icon: 'reputation', sortOrder: 15, isFeatured: false, is_hot_offer: false },
    { name: 'Renown Levels', slug: 'renown-levels', icon: 'level', sortOrder: 16, isFeatured: false, is_hot_offer: false },
    
    // achievements & mounts
    { name: 'Achievement Boost', slug: 'achievement-boost', icon: 'achievement', sortOrder: 17, isFeatured: false, is_hot_offer: false },
    { name: 'Mount Collection', slug: 'mount-collection', icon: 'mount', sortOrder: 18, isFeatured: false, is_hot_offer: false },
    { name: 'Rare Achievements', slug: 'rare-achievements', icon: 'achievement', sortOrder: 19, isFeatured: false, is_hot_offer: false },
    
    // other
    { name: 'Weekly Vault', slug: 'weekly-vault', icon: 'vault', sortOrder: 20, isFeatured: true, is_hot_offer: false },
    { name: 'Timewalking', slug: 'timewalking', icon: 'time', sortOrder: 21, isFeatured: false, is_hot_offer: false },
    { name: 'Seasonal Events', slug: 'seasonal-events', icon: 'event', sortOrder: 22, isFeatured: false, is_hot_offer: true },
    { name: 'Coaching', slug: 'coaching', icon: 'coach', sortOrder: 23, isFeatured: false, is_hot_offer: false },
    { name: 'Custom Orders', slug: 'custom-orders', icon: 'custom', sortOrder: 24, isFeatured: false, is_hot_offer: false }
];

// Services data with realistic pricing
const servicesData = [
    // Mythic+ Dungeons
    {
        title: 'Mythic+2-5 Boost',
        category: 'Mythic+ Dungeons',
        shortDescription: 'Complete Mythic+ dungeons from +2 to +5',
        description: 'Professional boost to complete Mythic+ dungeons at your desired keystone level. Our expert players will run the dungeon while you relax.',
        features: ['Instant delivery available', 'All dungeons included', 'Weekly chest loot', 'Professional gamers', 'Secure & safe'],
        pricing: { type: 'per_level', min_value: 2, max_value: 5, price_per_unit: 12 },
        deliveryTime: 1,
        deliveryTimeText: '1-2 Hours',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 3250,
        rating: 4.9
    },
    {
        title: 'Mythic+6-10 Boost',
        category: 'Mythic+ Dungeons',
        shortDescription: 'Complete Mythic+ dungeons from +6 to +10',
        description: 'Push your keystone higher with our expert carries. Get +6 to +10 completed efficiently.',
        features: ['All dungeons included', 'Great loot rewards', 'Weekly chest', 'Experienced players', 'Fast completion'],
        pricing: { type: 'per_level', min_value: 6, max_value: 10, price_per_unit: 25 },
        deliveryTime: 2,
        deliveryTimeText: '2-4 Hours',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 2180,
        rating: 4.8
    },
    {
        title: 'Mythic+10-15 Boost',
        category: 'Mythic+ Dungeons',
        shortDescription: 'High-level Mythic+ carry from +10 to +15',
        description: 'Elite-level carry for high Mythic+ keys. Get great gear and achieve +15 for weekly rewards.',
        features: ['High-end gear reward', 'Weekly chest at +15', 'Title achievement', 'Top players only', 'Stream available'],
        pricing: { type: 'per_level', min_value: 10, max_value: 15, price_per_unit: 55 },
        deliveryTime: 3,
        deliveryTimeText: '4-6 Hours',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 890,
        rating: 4.9
    },
    {
        title: 'Keystone Master Achievement',
        category: 'Mythic+ Dungeons',
        shortDescription: 'Complete all +15 dungeons for Keystone Master',
        description: 'Complete every dungeon at +15 level to earn the prestigious Keystone Master achievement and mount.',
        features: ['Keystone Master title', 'Exclusive mount', 'All dungeons +15', 'Complete achievement', 'Screenshot proof'],
        pricing: { type: 'fixed', basePrice: 299 },
        deliveryTime: 5,
        deliveryTimeText: '1-3 Days',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 560,
        rating: 5.0
    },

    // Raid Services
    {
        title: 'Amirdrassil Normal Raid Clear',
        category: 'Normal Raids',
        shortDescription: 'Full clear of Amirdrassil on Normal difficulty',
        description: 'Complete the latest raid on Normal difficulty. Perfect for gearing up and experiencing the content.',
        features: ['All 9 bosses', 'Full loot drop', 'Experience content', 'Carry or self-play', 'Achievements included'],
        pricing: { type: 'fixed', basePrice: 89, discount_percentage: 10 },
        deliveryTime: 3,
        deliveryTimeText: '3-5 Hours',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 1420,
        rating: 4.7
    },
    {
        title: 'Amirdrassil Heroic Full Clear',
        category: 'Heroic Raids',
        shortDescription: 'Complete Amirdrassil on Heroic difficulty',
        description: 'Push through Heroic difficulty for better gear and higher ilvl rewards.',
        features: ['All 9 heroic bosses', 'Higher ilvl loot', 'Tier set pieces', 'Elite carry team', 'Stream available'],
        pricing: { type: 'fixed', basePrice: 189, discount_percentage: 15 },
        deliveryTime: 4,
        deliveryTimeText: '5-8 Hours',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 980,
        rating: 4.8
    },
    {
        title: 'Amirdrassil Mythic Progression',
        category: 'Mythic Raids',
        shortDescription: 'Mythic progress with world-class players',
        description: 'Get world-class players to help progress through Mythic difficulty. We offer 1-9 boss carries.',
        features: ['Best players', 'Flexible loot trading', 'Mythic-only drops', 'Progression style', 'Custom runs'],
        pricing: { type: 'per_level', min_value: 1, max_value: 9, price_per_unit: 85 },
        deliveryTime: 7,
        deliveryTimeText: 'Variable',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 340,
        rating: 4.9
    },
    {
        title: ' mythic Raid Tier Set',
        category: 'Raid Tier Sets',
        shortDescription: 'Complete tier set from latest raid',
        description: 'Get the complete tier set from the latest raid tier. Choose which pieces you need.',
        features: ['Pick your pieces', 'Full tier set', 'High ilvl', 'Specific bosses', 'Guaranteed drops'],
        pricing: { type: 'fixed', basePrice: 450 },
        deliveryTime: 5,
        deliveryTimeText: '2-4 Days',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 220,
        rating: 4.8
    },

    // PvP Services
    {
        title: 'Arena 1400 Rating Boost',
        category: 'Arena Rating',
        shortDescription: 'Reach 1400 rating in Arena',
        description: 'Hit the 1400 rating threshold for Elite PvP gear and rewards. Perfect for seasonal gear.',
        features: ['1400 rating achieved', 'Elite gear unlocked', 'Seasonal rewards', 'Win trading available', 'Choice of bracket'],
        pricing: { type: 'fixed', basePrice: 79 },
        deliveryTime: 2,
        deliveryTimeText: '1-3 Days',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 1850,
        rating: 4.7
    },
    {
        title: 'Arena 1800 Rating Boost',
        category: 'Arena Rating',
        shortDescription: 'Reach 1800 rating for Elite gear',
        description: 'Push to 1800 rating for Elite gear and the much-coveted Gladiator mount.',
        features: ['1800 rating achieved', 'Elite gear set', 'Gladiator mount chance', 'Title achievement', 'Premium carry'],
        pricing: { type: 'fixed', basePrice: 249 },
        deliveryTime: 5,
        deliveryTimeText: '3-7 Days',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 720,
        rating: 4.8
    },
    {
        title: 'Arena 2400 Gladiator Push',
        category: 'Arena Rating',
        shortDescription: 'Push to 2400 for Gladiator title',
        description: 'Reach the ultimate 2400 rating for Gladiator title and exclusive mount. Our elite team handles it.',
        features: ['2400 Gladiator rating', 'Gladiator mount', 'Elite title', 'Top 0.1% reward', 'Best carry team'],
        pricing: { type: 'fixed', basePrice: 899 },
        deliveryTime: 10,
        deliveryTimeText: '7-14 Days',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 180,
        rating: 4.9
    },
    {
        title: 'RBG 1800 Rating Boost',
        category: 'RBG Rating',
        shortDescription: 'Reach 1800 in Rated Battlegrounds',
        description: 'Get to 1800 rating in Battlegrounds for Elite PvP gear through BG rewards.',
        features: ['1800 RBG rating', 'BG-specific gear', 'Win-focused play', 'Team or solo', 'Fast completion'],
        pricing: { type: 'fixed', basePrice: 199 },
        deliveryTime: 4,
        deliveryTimeText: '2-5 Days',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 450,
        rating: 4.6
    },

    // Leveling Services
    {
        title: 'Dragonflight 60-70 Power Leveling',
        category: 'Power Leveling',
        shortDescription: 'Level from 60 to 70 fast',
        description: 'Professional leveling service to get your character from 60 to 70 quickly and efficiently.',
        features: ['60-70 complete', 'Questing or dungeon', 'All perks unlocked', 'Flying unlocked', 'Gear at 70'],
        pricing: { type: 'fixed', basePrice: 45, discount_percentage: 20 },
        deliveryTime: 1,
        deliveryTimeText: '8-12 Hours',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 2100,
        rating: 4.8
    },
    {
        title: '1-70 Fast Leveling Package',
        category: 'Fast Leveling',
        shortDescription: 'Complete boost from level 1 to 70',
        description: 'Full leveling package from scratch. Get a ready-to-go max level character.',
        features: ['Start from level 1', 'Full 1-70 journey', 'All zones unlocked', 'Mounts & flying', 'Professions leveled'],
        pricing: { type: 'fixed', basePrice: 149 },
        deliveryTime: 3,
        deliveryTimeText: '2-4 Days',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 890,
        rating: 4.7
    },

    // Gold Services
    {
        title: 'Buy 100K Gold',
        category: 'Gold Farming',
        shortDescription: 'Instant delivery of 100K gold',
        description: 'Quick and safe gold delivery. Perfect for purchasing items, mounts, or gear.',
        features: ['Instant delivery', 'Safe methods only', 'Server-wide delivery', 'Best exchange rate', '24/7 support'],
        pricing: { type: 'quantity', min_value: 10000, max_value: 100000, price_per_unit: 0.18 },
        deliveryTime: 0,
        deliveryTimeText: 'Instant',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 8500,
        rating: 4.9
    },
    {
        title: 'Buy 500K Gold',
        category: 'Gold Farming',
        shortDescription: 'Bulk gold delivery - 500K',
        description: 'Bulk gold for serious players. Great for purchasing tier sets or expensive mounts.',
        features: ['500K gold', 'Bulk discount', 'Instant delivery', 'Safe transfer', 'Any server'],
        pricing: { type: 'quantity', min_value: 100000, max_value: 500000, price_per_unit: 0.15 },
        deliveryTime: 0,
        deliveryTimeText: 'Instant',
        is_hot_offer: true,
        isFeatured: true,
        orders_count: 3200,
        rating: 4.8
    },
    {
        title: 'Buy 1 Million Gold',
        category: 'Gold Farming',
        shortDescription: '1M gold - best value',
        description: 'Maximum gold for maximum value. Perfect for buying anything in the game.',
        features: ['1 Million gold', 'Best per-k rate', 'Instant delivery', 'Priority support', 'Any faction/server'],
        pricing: { type: 'quantity', min_value: 500000, max_value: 1000000, price_per_unit: 0.12 },
        deliveryTime: 0,
        deliveryTimeText: 'Instant',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 1200,
        rating: 4.9
    },

    // Reputation Services
    {
        title: 'Dragonflight Reputation Farm',
        category: 'Reputation Farming',
        shortDescription: 'Max out Dragonflight reputations',
        description: 'Get all Dragonflight factions to Exalted for rewards, mounts, and cosmetics.',
        features: ['All DF factions', 'Exalted level', 'Mount rewards', 'Tier 3 upgrades', 'All achievements'],
        pricing: { type: 'fixed', basePrice: 199 },
        deliveryTime: 3,
        deliveryTimeText: '2-4 Days',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 580,
        rating: 4.7
    },
    {
        title: 'Iskaara Renown Level 40',
        category: 'Renown Levels',
        shortDescription: 'Max renown for Iskaara',
        description: 'Get to maximum renown level for the Iskaara faction for all rewards.',
        features: ['Level 40 renown', 'All rewards unlocked', 'Emissary gear', 'Faction mounts', 'Quick delivery'],
        pricing: { type: 'fixed', basePrice: 59 },
        deliveryTime: 1,
        deliveryTimeText: '1-2 Days',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 340,
        rating: 4.6
    },

    // Achievements
    {
        title: 'Achievement Points Boost',
        category: 'Achievement Boost',
        shortDescription: 'Add thousands of achievement points',
        description: 'Get thousands of achievement points quickly. Choose between casual or hardcore packages.',
        features: ['Choose point amount', 'All achievements', 'Earn titles', 'Global unlock', 'Screenshot proof'],
        pricing: { type: 'per_level', min_value: 1000, max_value: 5000, price_per_unit: 0.08 },
        deliveryTime: 5,
        deliveryTimeText: 'Variable',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 420,
        rating: 4.5
    },
    {
        title: 'Champion of the Night Sky',
        category: 'Rare Achievements',
        shortDescription: 'Rare achievement completion',
        description: 'Get the rare "Champion of the Night Sky" achievement with minimal time investment.',
        features: ['Rare achievement', 'One-time completion', 'Screenshot proof', 'Expert farmers', 'Fast delivery'],
        pricing: { type: 'fixed', basePrice: 79 },
        deliveryTime: 2,
        deliveryTimeText: '1-3 Days',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 120,
        rating: 4.8
    },

    // Weekly Vault
    {
        title: 'Weekly Vault Complete',
        category: 'Weekly Vault',
        shortDescription: 'Complete all weekly vault activities',
        description: 'Let us complete all your weekly vault activities for maximum rewards.',
        features: ['4/4 activities', '9/9 dungeon clears', '4/4 raid bosses', '10 PvP wins', 'Max rewards'],
        pricing: { type: 'fixed', basePrice: 129 },
        deliveryTime: 2,
        deliveryTimeText: '2-3 Days',
        is_hot_offer: false,
        isFeatured: true,
        orders_count: 780,
        rating: 4.8
    },

    // Seasonal Events
    {
        title: 'Darkmoon Faire Complete',
        category: 'Seasonal Events',
        shortDescription: 'All Darkmoon Faire achievements',
        description: 'Complete all Darkmoon Faire achievements and get exclusive items.',
        features: ['All achievements', 'Exclusive items', 'Titles', 'Mounts', 'Yearly repeatable'],
        pricing: { type: 'fixed', basePrice: 49 },
        deliveryTime: 1,
        deliveryTimeText: '1 Day',
        is_hot_offer: true,
        isFeatured: false,
        orders_count: 290,
        rating: 4.7
    },

    // Coaching
    {
        title: '1-Hour Pro Coaching',
        category: 'Coaching',
        shortDescription: '1 hour of professional coaching',
        description: 'Get coached by a top player to improve your gameplay, rotation, and strategy.',
        features: ['1 hour session', 'Voice chat', 'Replay analysis', 'Custom tips', 'Recorded session'],
        pricing: { type: 'hourly', pricePerUnit: 35 },
        deliveryTime: 0,
        deliveryTimeText: 'Schedule',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 650,
        rating: 4.9
    },
    {
        title: '5-Hour Coaching Package',
        category: 'Coaching',
        shortDescription: '5 hours of intensive coaching',
        description: '5 comprehensive coaching sessions to dramatically improve your skills.',
        features: ['5 hours total', 'Voice & video', 'Full skill review', 'Practice plan', 'Ongoing support'],
        pricing: { type: 'fixed', basePrice: 150 },
        deliveryTime: 7,
        deliveryTimeText: '5 Days',
        is_hot_offer: false,
        isFeatured: false,
        orders_count: 180,
        rating: 5.0
    }
];

async function seed() {
    try {
        await connectDB();

        // 1. Find or Create World of Warcraft
        let game = await Game.findOne({ slug: 'world-of-warcraft' });
        
        if (!game) {
            game = await Game.findOne({ slug: 'wow' });
        }
        
        if (!game) {
            console.log('Creating World of Warcraft game...');
            game = await Game.create({
                name: 'World of Warcraft',
                title: 'World of Warcraft',
                slug: 'world-of-warcraft',
                category: 'MMORPG',
                description: 'The iconic MMORPG by Blizzard Entertainment',
                icon: '/uploads/games/wow.png',
                banner: '/uploads/games/wow.png',
                bgImage: '/uploads/bg/wow-bg.jpg',
                isPopular: true,
                isHot: true,
                displayOrder: 0
            });
            console.log(`✓ Created game: ${game.name}`);
        } else {
            console.log(`✓ Using existing game: ${game.name}`);
        }

        // 2. Clear existing categories and services for this game
        await Category.deleteMany({ gameId: game._id });
        await Service.deleteMany({ gameId: game._id });
        console.log('✓ Cleared old categories and services');

        // 3. Create Categories
        const categoryMap = {};
        for (const cat of categoriesData) {
            const category = await Category.create({
                gameId: game._id,
                name: cat.name,
                slug: cat.slug,
                icon: cat.icon,
                sortOrder: cat.sortOrder,
                isFeatured: cat.isFeatured,
                isActive: true,
                is_hot_offer: cat.is_hot_offer || false
            });
            categoryMap[cat.name] = category._id;
            categoryMap[cat.slug] = category;
            console.log(`✓ Created category: ${cat.name}`);
        }
        console.log(`✓ Created ${Object.keys(categoryMap).length / 2} categories`);

        // 4. Create Services
        for (const service of servicesData) {
            const categoryId = categoryMap[service.category];
            if (!categoryId) {
                console.log(`⚠ Skipping service "${service.title}" - category not found`);
                continue;
            }

            // Calculate final price
            let finalPrice = service.pricing.basePrice || 0;
            if (service.pricing.discount_percentage && service.pricing.discount_percentage > 0) {
                finalPrice = finalPrice * (1 - service.pricing.discount_percentage / 100);
            }

            // Create features array
            const features = service.features || [];

            const serviceData = {
                title: service.title,
                slug: slugify(service.title, { lower: true, strict: true }),
                shortDescription: service.shortDescription,
                description: service.description,
                gameId: game._id,
                categoryId: categoryId,
                categorySlug: service.category.toLowerCase().replace(/[^a-z0-9]/g, '-'),
                serviceType: 'boosting',
                pricing: {
                    type: service.pricing.type || 'fixed',
                    basePrice: service.pricing.basePrice || 0,
                    pricePerUnit: service.pricing.pricePerUnit || 0,
                    minPrice: service.pricing.min_value || 0,
                    maxPrice: service.pricing.max_value || 0,
                    discountPercent: service.pricing.discount_percentage || 0
                },
                pricingRules: {
                    type: 'range', // Use 'range' for pricingRules
                    basePrice: service.pricing.basePrice || 0,
                    min_value: service.pricing.min_value || null,
                    max_value: service.pricing.max_value || null,
                    price_per_unit: service.pricing.price_per_unit || null,
                    discount_percentage: service.pricing.discount_percentage || 0
                },
                price: Math.round(finalPrice * 100) / 100,
                deliveryTime: service.deliveryTime,
                deliveryTimeText: service.deliveryTimeText,
                features: features,
                isActive: true,
                status: 'active',
                is_hot_offer: service.is_hot_offer || false,
                isFeatured: service.isFeatured || false,
                orders_count: service.orders_count || Math.floor(Math.random() * 1000),
                rating: service.rating || 4.5,
                reviewsCount: Math.floor((service.orders_count || 100) * 0.3),
                popularityScore: service.orders_count || Math.floor(Math.random() * 1000),
                displayOrder: servicesData.indexOf(service)
            };

            await Service.create(serviceData);
            console.log(`✓ Created service: ${service.title}`);
        }

        console.log('\n========================================');
        console.log('🎉 Seeding completed successfully!');
        console.log(`   Game: ${game.name}`);
        console.log(`   Categories: ${categoriesData.length}`);
        console.log(`   Services: ${servicesData.length}`);
        console.log('========================================\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

seed();
