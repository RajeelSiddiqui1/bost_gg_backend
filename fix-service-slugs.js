const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Service = require('./models/Service');

async function fixServiceSlugs() {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);

        const services = await Service.find({});
        console.log(`Checking ${services.length} services...`);

        for (const service of services) {
            let changed = false;
            if (!service.categorySlug && service.category) {
                service.categorySlug = service.category.toLowerCase();
                changed = true;
            }
            if (changed) {
                await service.save();
                console.log(`Updated slugs for: ${service.title}`);
            }
        }

        console.log('Fixed all service category slugs.');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
fixServiceSlugs();
