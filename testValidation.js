const Joi = require('joi');
const { create } = require('./utils/validationSchemas').serviceSchemas;
const mongoose = require('mongoose');

// This mimics what req.body looks like after multer parses it, but before createService parses it
const reqBodyRaw = {
    name: 'Test Service',
    title: 'Test Service',
    description: 'A test description',
    shortDescription: 'Short test',
    categoryId: new mongoose.Types.ObjectId().toString(),
    gameId: new mongoose.Types.ObjectId().toString(),
    serviceType: 'boosting',
    status: 'active',
    // These are stringified by the frontend before sending via formData
    pricing: JSON.stringify({
        type: 'fixed',
        basePrice: 10,
        pricePerUnit: 0,
        minPrice: 0,
        maxPrice: 0,
        discountPercent: 0,
        tiers: [],
        dynamicConfig: { enabled: false, formula: '', variables: {} }
    }),
    features: JSON.stringify([]),
    requirements: JSON.stringify([]),
    tags: JSON.stringify([]),
    platforms: JSON.stringify([]),
    regions: JSON.stringify([]),
    serviceOptions: JSON.stringify([]),
    faqs: JSON.stringify([])
};

// Simulation of createService parsing logic
const fieldsToParse = ['pricing', 'features', 'requirements', 'tags', 'platforms', 'regions', 'serviceOptions', 'sidebarSections', 'speedOptions', 'faqs', 'dynamicFields', 'sampleReviews'];
fieldsToParse.forEach(field => {
    if (typeof reqBodyRaw[field] === 'string' && reqBodyRaw[field].trim() !== '') {
        try {
            reqBodyRaw[field] = JSON.parse(reqBodyRaw[field]);
        } catch (e) {
            if (['features', 'requirements', 'tags', 'platforms', 'regions'].includes(field)) {
                reqBodyRaw[field] = reqBodyRaw[field]
                    .split(',')
                    .map(item => item.trim())
                    .filter(item => item !== '');
            }
        }
    } else if (typeof reqBodyRaw[field] === 'string' && reqBodyRaw[field].trim() === '') {
        if (['features', 'requirements', 'tags', 'platforms', 'regions', 'serviceOptions'].includes(field)) {
            reqBodyRaw[field] = [];
        } else if (field === 'pricing') {
            reqBodyRaw[field] = undefined;
        }
    }
});

const { error, value } = create.validate(reqBodyRaw, { abortEarly: false, stripUnknown: true });
if (error) {
    console.error("VALIDATION ERRORS:");
    error.details.forEach(d => console.error("-", d.message));
} else {
    console.log("VALIDATION SUCCESS");
}
