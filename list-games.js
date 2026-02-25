const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Game = require('./models/Game');

async function listGames() {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);
        const games = await Game.find({ isActive: true }).select('name slug _id');
        console.log(JSON.stringify(games, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
listGames();
