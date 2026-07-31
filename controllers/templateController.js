const db = require('../models');
const Template = db.Template;

// CREATE
async function createTemplate(req, res) {
  try {
    const { name, config } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'name is required'
      });
    }

    const template = await Template.create({ name, config });

    return res.status(201).json({
      success: true,
      message: 'Template created successfully',
      template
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
async function getAllTemplates(req, res) {
  try {
    const templates = await Template.findAll();

    return res.status(200).json({
      success: true,
      count: templates.length,
      templates
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

// READ ONE
async function getTemplateById(req, res) {
  try {
    const template = await Template.findByPk(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    return res.status(200).json({
      success: true,
      template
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
async function updateTemplate(req, res) {
  try {
    const template = await Template.findByPk(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    await template.update(req.body);

    return res.status(200).json({
      success: true,
      message: 'Template updated successfully',
      template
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
async function deleteTemplate(req, res) {
  try {
    const template = await Template.findByPk(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    await template.destroy();

    return res.status(200).json({
      success: true,
      message: 'Template deleted successfully'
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
  createTemplate,
  getAllTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate
};