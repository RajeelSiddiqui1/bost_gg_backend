/**
 * Migration: Sync Game title = name for all existing documents
 * Run: node scripts/syncGameTitles.js
 */
require('dotenv').config();
const mongoose = require('mongoose');

async function syncGameTitles() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const result = await db.collection('games').updateMany(
            // Only update games where title is missing or empty
            { $or: [{ title: { $exists: false } }, { title: '' }, { title: null }] },
            [{ $set: { title: '$name' } }]
        );

        console.log(`✅ Updated ${result.modifiedCount} game(s) — set title = name`);
    } catch (err) {
        console.error('❌ Migration failed:', err.message);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

syncGameTitles();
