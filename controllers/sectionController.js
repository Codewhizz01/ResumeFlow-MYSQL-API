const db = require('../models');
const Section = db.Section;

async function createSection(req, res) {
  try {
    const { heading, position, documentId } = req.body;

    if (!heading || !documentId) {
      return res.status(400).json({
        success: false,
        message: 'heading and documentId are required'
      });
    }

    const section = await Section.create({ heading, position, documentId });

    return res.status(201).json({
      success: true,
      message: 'Section created successfully',
      section
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function getAllSections(req, res) {
  try {
    const sections = await Section.findAll();
    return res.status(200).json({
      success: true,
      count: sections.length,
      sections
    });
  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function getSectionById(req, res) {
  try {
    const section = await Section.findByPk(req.params.id, {
      include: [db.Document, db.Item]
    });

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    return res.status(200).json({
      success: true,
      section
    });
  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function updateSection(req, res) {
  try {
    const section = await Section.findByPk(req.params.id);

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    await section.update(req.body);

    return res.status(200).json({
      success: true,
      message: 'Section updated successfully',
      section
    });
  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function deleteSection(req, res) {
  try {
    const section = await Section.findByPk(req.params.id);

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    await section.destroy();

    return res.status(200).json({
      success: true,
      message: 'Section deleted successfully'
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
  createSection,
  getAllSections,
  getSectionById,
  updateSection,
  deleteSection
};