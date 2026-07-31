const db = require('../models');
const Item = db.Item;

async function createItem(req, res) {
  try {
    const { content, position, sectionId } = req.body;

    if (!content || !sectionId) {
      return res.status(400).json({
        success: false,
        message: 'content and sectionId are required'
      });
    }

    const item = await Item.create({ content, position, sectionId });

    return res.status(201).json({
      success: true,
      message: 'Item created successfully',
      item
    });

  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function getAllItems(req, res) {
  try {
    const items = await Item.findAll();
    return res.status(200).json({
      success: true,
      count: items.length,
      items
    });
  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function getItemById(req, res) {
  try {
    const item = await Item.findByPk(req.params.id, {
      include: [db.Section]
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    return res.status(200).json({
      success: true,
      item
    });
  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function updateItem(req, res) {
  try {
    const item = await Item.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    await item.update(req.body);

    return res.status(200).json({
      success: true,
      message: 'Item updated successfully',
      item
    });
  } catch (e) {
    return res.status(400).json({
      success: false,
      message: 'Internal server error',
      error: e.message
    });
  }
}

async function deleteItem(req, res) {
  try {
    const item = await Item.findByPk(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    await item.destroy();

    return res.status(200).json({
      success: true,
      message: 'Item deleted successfully'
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
  createItem,
  getAllItems,
  getItemById,
  updateItem,
  deleteItem
};