const mongoose = require('mongoose');

const ngoSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  location: {
    // GeoJSON format is mandatory for "Find Nearby" queries
    type: { 
      type: String, 
      enum: ['Point'], 
      default: 'Point' 
    },
    coordinates: { 
      type: [Number], // [Longitude, Latitude]
      required: true 
    }
  },
  inventory: [{ 
    item: String, 
    quantity: Number 
  }]
});

// This index makes the "Find Nearby" query work fast
ngoSchema.index({ location: '2dsphere' }); 

module.exports = mongoose.model('NGO', ngoSchema);