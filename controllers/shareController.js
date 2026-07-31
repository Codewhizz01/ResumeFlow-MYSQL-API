const db = require('../models');
const Share = db.Share;

async function createShare(req, res) {
  try {
    const { slug, documentId } = req.body;

    if (!slug || !documentId) {
      return res.status(400).json({ success: false, message: 'slug and documentId are required' });
    }

    const share = await Share.create({ slug, documentId });

    return res.status(201).json({ success: true, message: 'Share created successfully', share });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function getAllShares(req, res) {
  try {
    const shares = await Share.findAll();
    return res.status(200).json({ success: true, count: shares.length, shares });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function getShareById(req, res) {
  try {
    const share = await Share.findByPk(req.params.id, { include: [db.Document] });
    if (!share) return res.status(404).json({ success: false, message: 'Share not found' });
    return res.status(200).json({ success: true, share });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function updateShare(req, res) {
  try {
    const share = await Share.findByPk(req.params.id);
    if (!share) return res.status(404).json({ success: false, message: 'Share not found' });
    await share.update(req.body);
    return res.status(200).json({ success: true, message: 'Share updated successfully', share });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function deleteShare(req, res) {
  try {
    const share = await Share.findByPk(req.params.id);
    if (!share) return res.status(404).json({ success: false, message: 'Share not found' });
    await share.destroy();
    return res.status(200).json({ success: true, message: 'Share deleted successfully' });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

module.exports = { createShare, getAllShares, getShareById, updateShare, deleteShare };