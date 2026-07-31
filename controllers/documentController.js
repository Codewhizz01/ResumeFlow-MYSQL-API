const db = require('../models');
const Document = db.Document;

// CREATE
async function createDocument(req, res) {
  try {
    const { title, type, userId, templateId } = req.body;

    if (!title || !type || !userId) {
      return res.status(400).json({
        success: false,
        message: 'title, type, and userId are required'
      });
    }

    const document = await Document.create({ title, type, userId, templateId });

    return res.status(201).json({
      success: true,
      message: 'Document created successfully',
      document
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

// READ ALL
async function getAllDocuments(req, res) {
  try {
    const documents = await Document.findAll();

    return res.status(200).json({
      success: true,
      count: documents.length,
      documents
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

// READ ONE (with related User + Template data)
async function getDocumentById(req, res) {
  try {
    const document = await Document.findByPk(req.params.id, {
      include: [db.User, db.Template]
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    return res.status(200).json({
      success: true,
      document
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

// UPDATE
async function updateDocument(req, res) {
  try {
    const document = await Document.findByPk(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    await document.update(req.body);

    return res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      document
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

// DELETE
async function deleteDocument(req, res) {
  try {
    const document = await Document.findByPk(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    await document.destroy();

    return res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

module.exports = {
  createDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument
};