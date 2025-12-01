const WebSource = require('../models/WebSource');
const { validationResult } = require('express-validator');

// Get all web sources for user
exports.getAllWebSources = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = { user: req.user.id };

    if (status) {
      query.status = status;
    }

    let sources;
    if (global.usingMockDB && global.mockDB && global.mockDB.WebSource) {
      sources = await global.mockDB.WebSource.find(query);
    } else {
      sources = await WebSource.find(query).sort({ createdAt: -1 });
    }

    // Filter by search if provided
    if (search) {
      const searchLower = search.toLowerCase();
      sources = sources.filter(s => 
        s.name.toLowerCase().includes(searchLower) || 
        s.url.toLowerCase().includes(searchLower)
      );
    }

    res.json({
      success: true,
      data: sources,
      count: sources.length,
    });
  } catch (error) {
    console.error('Error fetching web sources:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch web sources',
    });
  }
};

// Get single web source
exports.getWebSource = async (req, res) => {
  try {
    let source;
    if (global.usingMockDB && global.mockDB && global.mockDB.WebSource) {
      source = await global.mockDB.WebSource.findById(req.params.id);
    } else {
      source = await WebSource.findById(req.params.id);
    }

    if (!source) {
      return res.status(404).json({
        success: false,
        error: 'Web source not found',
      });
    }

    // Check ownership
    if (source.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this web source',
      });
    }

    res.json({
      success: true,
      data: source,
    });
  } catch (error) {
    console.error('Error fetching web source:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch web source',
    });
  }
};

// Create web source
exports.createWebSource = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const webSourceData = {
      ...req.body,
      user: req.user.id,
    };

    let source;
    if (global.usingMockDB && global.mockDB && global.mockDB.WebSource) {
      source = await global.mockDB.WebSource.create(webSourceData);
    } else {
      source = new WebSource(webSourceData);
      await source.save();
    }

    res.status(201).json({
      success: true,
      data: source,
    });
  } catch (error) {
    console.error('Error creating web source:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create web source',
    });
  }
};

// Update web source
exports.updateWebSource = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let source;
    if (global.usingMockDB && global.mockDB && global.mockDB.WebSource) {
      source = await global.mockDB.WebSource.findById(req.params.id);
    } else {
      source = await WebSource.findById(req.params.id);
    }

    if (!source) {
      return res.status(404).json({
        success: false,
        error: 'Web source not found',
      });
    }

    // Check ownership
    if (source.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this web source',
      });
    }

    // Update fields
    Object.assign(source, req.body, { updatedAt: new Date() });

    if (global.usingMockDB && global.mockDB && global.mockDB.WebSource) {
      await global.mockDB.WebSource.findByIdAndUpdate(req.params.id, req.body);
    } else {
      await source.save();
    }

    res.json({
      success: true,
      data: source,
    });
  } catch (error) {
    console.error('Error updating web source:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update web source',
    });
  }
};

// Delete web source
exports.deleteWebSource = async (req, res) => {
  try {
    let source;
    if (global.usingMockDB && global.mockDB && global.mockDB.WebSource) {
      source = await global.mockDB.WebSource.findById(req.params.id);
    } else {
      source = await WebSource.findById(req.params.id);
    }

    if (!source) {
      return res.status(404).json({
        success: false,
        error: 'Web source not found',
      });
    }

    // Check ownership
    if (source.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this web source',
      });
    }

    if (global.usingMockDB && global.mockDB && global.mockDB.WebSource) {
      await global.mockDB.WebSource.findByIdAndDelete(req.params.id);
    } else {
      await WebSource.findByIdAndDelete(req.params.id);
    }

    res.json({
      success: true,
      message: 'Web source deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting web source:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete web source',
    });
  }
};





