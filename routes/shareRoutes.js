const express = require('express');
const router = express.Router();
const { createShare, getAllShares, getShareById, updateShare, deleteShare } = require('../controllers/shareController');

router.post('/', createShare);
router.get('/', getAllShares);
router.get('/:id', getShareById);
router.put('/:id', updateShare);
router.delete('/:id', deleteShare);

module.exports = router;