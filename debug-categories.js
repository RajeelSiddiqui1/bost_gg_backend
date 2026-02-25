const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Service = require('./models/Service');
const Game = require('./models/Game');

async function debug() {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);

        const services = await Service.find({}).limit(10).select('title category categorySlug gameId');
        console.log('--- Services Sample ---');
        console.log(JSON.stringify(services, null, 2));

        const games = await Game.find({}).limit(5).select('name slug serviceCategories');
        console.log('--- Games Sample ---');
        console.log(JSON.stringify(games, null, 2));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
debug();
