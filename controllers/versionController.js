const db = require('../models');
const Version = db.Version;

async function createVersion(req, res) {
  try {
    const { snapshot, label, documentId } = req.body;

    if (!snapshot || !documentId) {
      return res.status(400).json({
        success: false,
        message: 'snapshot and documentId are required'
      });
    }

    const version = await Version.create({ snapshot, label, documentId });

    return res.status(201).json({
      success: true,
      message: 'Version created successfully',
      version
    });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function getAllVersions(req, res) {
  try {
    const versions = await Version.findAll();
    return res.status(200).json({ success: true, count: versions.length, versions });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function getVersionById(req, res) {
  try {
    const version = await Version.findByPk(req.params.id, { include: [db.Document] });
    if (!version) return res.status(404).json({ success: false, message: 'Version not found' });
    return res.status(200).json({ success: true, version });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function updateVersion(req, res) {
  try {
    const version = await Version.findByPk(req.params.id);
    if (!version) return res.status(404).json({ success: false, message: 'Version not found' });
    await version.update(req.body);
    return res.status(200).json({ success: true, message: 'Version updated successfully', version });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function deleteVersion(req, res) {
  try {
    const version = await Version.findByPk(req.params.id);
    if (!version) return res.status(404).json({ success: false, message: 'Version not found' });
    await version.destroy();
    return res.status(200).json({ success: true, message: 'Version deleted successfully' });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

module.exports = { createVersion, getAllVersions, getVersionById, updateVersion, deleteVersion };