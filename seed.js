require('dotenv').config();
const mongoose = require('mongoose');
const logger = require('./config/logger');
const Game = require('./models/Game');
const Offer = require('./models/Offer');

// Models defined in index.js on-the-fly, so we define them here for seeding
const statSchema = new mongoose.Schema({ label: String, value: String });
const testimonialSchema = new mongoose.Schema({ author: String, text: String, rating: Number, service: String });
const guideSchema = new mongoose.Schema({ title: String, image: String, game: String });

const Stat = mongoose.models.Stat || mongoose.model('Stat', statSchema);
const Testimonial = mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);
const Guide = mongoose.models.Guide || mongoose.model('Guide', guideSchema);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/boostgg');
        logger.info('MongoDB Connected for seeding');
    } catch (error) {
        logger.error(`MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        await connectDB();

        // Clear existing data
        await Game.deleteMany({});
        await Offer.deleteMany({});
        await Stat.deleteMany({});
        await Testimonial.deleteMany({});
        await Guide.deleteMany({});

        // Seed games (Exactly as shown in hero grid)
        const gamesList = [
            { title: 'World of Warcraft', subtitle: 'Midnight Pre-Orders', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600', offersCount: '959', isActive: true },
            { title: 'Destiny 2', subtitle: 'Exotics, Raids, Trials', image: 'https://images.unsplash.com/photo-1614027126279-f1943004a883?q=80&w=600', offersCount: '450', isActive: true },
            { title: 'Diablo IV', subtitle: 'Altars, Leveling, Items', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600', offersCount: '1,200', isActive: true },
            { title: 'Path of Exile', subtitle: 'Currency, Items, Maps', image: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?q=80&w=600', offersCount: '850', isActive: true },
            { title: 'Tarkov', subtitle: 'Roubles, Items, Tasks', image: 'https://images.unsplash.com/photo-1552824734-192070795325?q=80&w=600', offersCount: '320', isActive: true },
            { title: 'LoL', subtitle: 'Ranked, Empyrean', image: 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?q=80&w=600', offersCount: '560', isActive: true },
            { title: 'FFXIV', subtitle: 'Gil, Powerleveling', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600', offersCount: '410', isActive: true },
            { title: 'Runescape', subtitle: 'Runes, Items', image: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?q=80&w=600', offersCount: '290', isActive: true }
        ];
        await Game.insertMany(gamesList);

        // Seed offers with dynamic calculators
        const offersList = [
            {
                title: 'Powerleveling 1-80 (Midnight)',
                game: 'World of Warcraft',
                category: 'Powerleveling',
                image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400',
                price: 4500,
                oldPrice: 9000,
                discount: '50% OFF',
                description: 'Experience the fastest leveling in World of Warcraft. Our professional boosters will handle your character with care, reaching your desired level in record time.',
                requirements: ['Battle.net Account', 'Active Subscription', 'Character level 1+'],
                rating: 5,
                reviews: '1,240',
                platform: 'PC',
                features: ['Fast Leveling', 'Safe Method', 'All Loot Kept'],
                calculatorType: 'slider',
                calculatorSettings: {
                    min: 1,
                    max: 80,
                    unitName: 'Level',
                    basePrice: 150, // Price per level
                    step: 1
                },
                options: [
                    {
                        name: 'Speed Upgrade',
                        type: 'radio',
                        choices: [
                            { label: 'Normal Speed', priceModifier: 0, isDefault: true },
                            { label: 'Express (+20% Speed)', priceModifier: 500 },
                            { label: 'Super Express (+50% Speed)', priceModifier: 1200 }
                        ]
                    },
                    {
                        name: 'Additional Services',
                        type: 'checkbox',
                        choices: [
                            { label: 'Streaming (+10%)', priceModifier: 350 },
                            { label: 'Full Heroic Dungeon Gear', priceModifier: 2500 },
                            { label: 'Unlock All Flying Paths', priceModifier: 800 }
                        ]
                    }
                ],
                isActive: true
            },
            {
                title: 'Trials of Osiris Flawless',
                game: 'Destiny 2',
                category: 'PvP Services',
                image: 'https://images.unsplash.com/photo-1614027126279-f1943004a883?q=80&w=400',
                price: 5200,
                oldPrice: 10400,
                discount: '50% OFF',
                description: 'Get guaranteed access to the Lighthouse and earn elite Adept rewards. Our top-tier PvP players will ensure a flawless 7-0 run on your account.',
                requirements: ['Power Level 1800+', 'Trials Access Unlocked'],
                rating: 5,
                reviews: '2,100',
                platform: 'PC',
                features: ['Lighthouse Visit', 'Adept Rewards', 'Fast Service'],
                calculatorType: 'none',
                options: [
                    {
                        name: 'Play Style',
                        type: 'radio',
                        choices: [
                            { label: 'Account Sharing', priceModifier: 0, isDefault: true },
                            { label: 'Self-Play (Play along)', priceModifier: 1500 }
                        ]
                    }
                ],
                isActive: true
            },
            {
                title: 'Gold / Currency Farming',
                game: 'Path of Exile',
                category: 'Currency',
                image: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?q=80&w=400',
                price: 1200,
                description: 'Buy PoE Divine Orbs and other currency fast. Instant delivery and safest trading methods guaranteed.',
                calculatorType: 'slider',
                calculatorSettings: {
                    min: 10,
                    max: 500,
                    unitName: 'Divine Orbs',
                    basePrice: 85, // Price per orb
                    step: 5
                },
                isActive: true
            }
        ];
        await Offer.insertMany(offersList);

        // Seed stats
        await Stat.insertMany([
            { label: 'Unique orders', value: '10 000' },
            { label: 'Pro players', value: '3 000' },
            { label: 'Orders completed', value: '12M' },
            { label: 'Happy customers', value: '200k' }
        ]);

        // Seed testimonials
        await Testimonial.insertMany([
            { author: 'Dennis K. v. Praag', text: 'I am very happy with the service. I have used it multiple times and I was always satisfied.', rating: 5, service: 'WoW Booster' },
            { author: 'Dr. Basil Mahmoud', text: 'Very good service. Fast and reliable. Highly recommended for any serious gamer.', rating: 5, service: 'D2 Booster' }
        ]);

        logger.info(`✅ Seeded all marketplace data for BoostGG`);
        process.exit(0);
    } catch (error) {
        logger.error(`Seeding error: ${error.message}`);
        process.exit(1);
    }
};

seedData();
