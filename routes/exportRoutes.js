const express = require('express');
const router = express.Router();
const { createExport, getAllExports, getExportById, updateExport, deleteExport } = require('../controllers/exportController');

router.post('/', createExport);
router.get('/', getAllExports);
router.get('/:id', getExportById);
router.put('/:id', updateExport);
router.delete('/:id', deleteExport);

module.exports = router;