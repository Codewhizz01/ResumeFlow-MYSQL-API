const express = require('express');
const router = express.Router();
const { createVersion, getAllVersions, getVersionById, updateVersion, deleteVersion } = require('../controllers/versionController');

router.post('/', createVersion);
router.get('/', getAllVersions);
router.get('/:id', getVersionById);
router.put('/:id', updateVersion);
router.delete('/:id', deleteVersion);

module.exports = router;