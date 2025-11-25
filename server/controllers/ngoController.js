const NGO = require('../models/ngoModel');

// 1. Get Nearby NGOs
const getNearbyNGOs = async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) {
      const allNgos = await NGO.find();
      return res.status(200).json({ success: true, data: allNgos });
    }
    const ngos = await NGO.find({
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: 10000
        }
      }
    });
    res.status(200).json({ success: true, count: ngos.length, data: ngos });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// 2. Update Inventory (NEW FEATURE)
const updateInventory = async (req, res) => {
  try {
    const { id } = req.params; // The NGO's ID
    const { inventory } = req.body; // The new list of items

    const updatedNGO = await NGO.findByIdAndUpdate(
      id, 
      { inventory }, 
      { new: true } // Return the updated document
    );

    res.status(200).json({ success: true, data: updatedNGO });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Update Failed' });
  }
};

module.exports = { getNearbyNGOs, updateInventory };