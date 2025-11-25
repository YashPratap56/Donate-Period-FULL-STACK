const express = require('express');
const router = express.Router();
const { getNearbyNGOs, updateInventory } = require('../controllers/ngoController');

// Get NGOs
router.get('/', getNearbyNGOs);

// Update Inventory (The :id part is a dynamic placeholder)
router.put('/:id', updateInventory);

module.exports = router;