const db = require('../models');
const Export = db.Export;

async function createExport(req, res) {
  try {
    const { format, fileUrl, documentId, userId } = req.body;

    if (!format || !documentId || !userId) {
      return res.status(400).json({ success: false, message: 'format, documentId, and userId are required' });
    }

    const exportRecord = await Export.create({ format, fileUrl, documentId, userId });

    return res.status(201).json({ success: true, message: 'Export created successfully', export: exportRecord });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function getAllExports(req, res) {
  try {
    const exports = await Export.findAll();
    return res.status(200).json({ success: true, count: exports.length, exports });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function getExportById(req, res) {
  try {
    const exportRecord = await Export.findByPk(req.params.id, { include: [db.Document, db.User] });
    if (!exportRecord) return res.status(404).json({ success: false, message: 'Export not found' });
    return res.status(200).json({ success: true, export: exportRecord });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function updateExport(req, res) {
  try {
    const exportRecord = await Export.findByPk(req.params.id);
    if (!exportRecord) return res.status(404).json({ success: false, message: 'Export not found' });
    await exportRecord.update(req.body);
    return res.status(200).json({ success: true, message: 'Export updated successfully', export: exportRecord });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function deleteExport(req, res) {
  try {
    const exportRecord = await Export.findByPk(req.params.id);
    if (!exportRecord) return res.status(404).json({ success: false, message: 'Export not found' });
    await exportRecord.destroy();
    return res.status(200).json({ success: true, message: 'Export deleted successfully' });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

module.exports = { createExport, getAllExports, getExportById, updateExport, deleteExport };