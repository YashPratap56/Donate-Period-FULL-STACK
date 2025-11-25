const mongoose = require('mongoose');
const dotenv = require('dotenv');
const NGO = require('./models/ngoModel');

dotenv.config();

// Connect to DB
mongoose.connect('mongodb://localhost:27017/donate_period')
  .then(() => console.log('MongoDB Connected for Seeding'))
  .catch(err => console.log(err));

// Sample NGOs in Varanasi (Sigra, Lanka, Assi Ghat areas)
const ngos = [
  {
    name: "Kashi Annapurna Trust",
    location: { type: "Point", coordinates: [82.9739, 25.3176] }, // Near Sigra
    inventory: [{ item: "Rice", quantity: 50 }, { item: "Blankets", quantity: 10 }]
  },
  {
    name: "Ganga Sewa Nidhi",
    location: { type: "Point", coordinates: [83.0063, 25.2818] }, // Near Assi Ghat
    inventory: [{ item: "Medical Kits", quantity: 5 }, { item: "Water", quantity: 100 }]
  },
  {
    name: "Varanasi Youth Foundation",
    location: { type: "Point", coordinates: [82.9974, 25.2677] }, // Near BHU/Lanka
    inventory: [{ item: "Books", quantity: 200 }, { item: "Clothes", quantity: 50 }]
  }
];

const seedDB = async () => {
  await NGO.deleteMany({}); // Clear old data
  await NGO.insertMany(ngos);
  console.log('✅ Database Seeded with Varanasi NGOs!');
  process.exit();
};

seedDB();