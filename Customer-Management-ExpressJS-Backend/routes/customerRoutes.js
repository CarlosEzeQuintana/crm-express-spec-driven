const express = require('express');
const customerController = require('../controllers/customerController');
const interactionController = require('../controllers/interactionController');

const router = express.Router();

router.get('/export', customerController.exportCustomers);
router.get('/', customerController.list);
router.post('/', customerController.create);
router.get('/:id/interactions', interactionController.listByCustomer);
router.post('/:id/interactions', interactionController.create);
router.get('/:id', customerController.getById);
router.put('/:id', customerController.update);
router.delete('/:id', customerController.remove);

module.exports = router;
