const db = require('../models');
const Application = db.Application;

async function createApplication(req, res) {
  try {
    const { company, role, status, userId, documentId } = req.body;

    if (!company || !role || !userId) {
      return res.status(400).json({ success: false, message: 'company, role, and userId are required' });
    }

    const application = await Application.create({ company, role, status: status || 'saved', userId, documentId });

    return res.status(201).json({ success: true, message: 'Application created successfully', application });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function getAllApplications(req, res) {
  try {
    const applications = await Application.findAll();
    return res.status(200).json({ success: true, count: applications.length, applications });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function getApplicationById(req, res) {
  try {
    const application = await Application.findByPk(req.params.id, { include: [db.User, db.Document] });
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    return res.status(200).json({ success: true, application });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function updateApplication(req, res) {
  try {
    const application = await Application.findByPk(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    await application.update(req.body);
    return res.status(200).json({ success: true, message: 'Application updated successfully', application });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

async function deleteApplication(req, res) {
  try {
    const application = await Application.findByPk(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    await application.destroy();
    return res.status(200).json({ success: true, message: 'Application deleted successfully' });
  } catch (e) {
    return res.status(400).json({ success: false, message: 'Internal server error', error: e.message });
  }
}

module.exports = { createApplication, getAllApplications, getApplicationById, updateApplication, deleteApplication };