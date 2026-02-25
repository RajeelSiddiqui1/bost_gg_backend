const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Game = require('./models/Game');

const CATEGORIES = [
    { name: 'Rank', slug: 'rank' },
    { name: 'Wins', slug: 'wins' },
    { name: 'Coaching', slug: 'coaching' },
    { name: 'Packs', slug: 'packs' },
    { name: 'Gold', slug: 'gold' },
    { name: 'Misc', slug: 'misc' }
];

const WOW_CATEGORIES = [
    { name: 'Dungeon', slug: 'dungeon' },
    { name: 'Raid', slug: 'raid' },
    { name: 'PvP', slug: 'pvp' },
    { name: 'Leveling', slug: 'leveling' },
    { name: 'Gold', slug: 'gold' }
];

async function updateGames() {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);

        const games = await Game.find({ isActive: true });
        for (const game of games) {
            const cats = game.slug === 'wow' ? WOW_CATEGORIES : CATEGORIES;
            game.serviceCategories = cats;
            await game.save();
            console.log(`Updated categories for: ${game.name}`);
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
updateGames();
