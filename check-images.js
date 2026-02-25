const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Game = require('./models/Game');

async function checkGameImages() {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);
        const games = await Game.find({ isActive: true }).select('name slug characterImage bgImage icon banner');

        console.log('Current Game Image Status:');
        games.forEach(g => {
            console.log(`--- ${g.name} (${g.slug}) ---`);
            console.log(`Character: ${g.characterImage}`);
            console.log(`Background: ${g.bgImage}`);
            console.log(`Icon: ${g.icon}`);
            console.log(`Banner: ${g.banner}`);
            console.log('');
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
checkGameImages();
