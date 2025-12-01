const ContentBrief = require('../models/ContentBrief');
const { validationResult } = require('express-validator');

// Get all content briefs for user
exports.getAllBriefs = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = { user: req.user.id };

    if (status) {
      query.status = status;
    }

    let briefs;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      briefs = await global.mockDB.ContentBrief.find(query);
    } else {
      briefs = await ContentBrief.find(query).sort({ createdAt: -1 });
    }

    // Filter by search if provided
    if (search) {
      const searchLower = search.toLowerCase();
      briefs = briefs.filter(b => 
        b.title.toLowerCase().includes(searchLower) ||
        (b.objective && b.objective.toLowerCase().includes(searchLower))
      );
    }

    res.json({
      success: true,
      data: briefs,
      count: briefs.length,
    });
  } catch (error) {
    console.error('Error fetching content briefs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch content briefs',
    });
  }
};

// Get single content brief
exports.getBrief = async (req, res) => {
  try {
    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.findById(req.params.id);
    } else {
      brief = await ContentBrief.findById(req.params.id).populate('relatedIdeas');
    }

    if (!brief) {
      return res.status(404).json({
        success: false,
        error: 'Content brief not found',
      });
    }

    // Check ownership
    if (brief.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this content brief',
      });
    }

    res.json({
      success: true,
      data: brief,
    });
  } catch (error) {
    console.error('Error fetching content brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch content brief',
    });
  }
};

// Create content brief
exports.createBrief = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const briefData = {
      ...req.body,
      user: req.user.id,
    };

    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.create(briefData);
    } else {
      brief = new ContentBrief(briefData);
      await brief.save();
    }

    res.status(201).json({
      success: true,
      data: brief,
    });
  } catch (error) {
    console.error('Error creating content brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create content brief',
    });
  }
};

// Update content brief
exports.updateBrief = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.findById(req.params.id);
    } else {
      brief = await ContentBrief.findById(req.params.id);
    }

    if (!brief) {
      return res.status(404).json({
        success: false,
        error: 'Content brief not found',
      });
    }

    // Check ownership
    if (brief.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this content brief',
      });
    }

    // Update fields
    Object.assign(brief, req.body, { updatedAt: new Date() });

    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      await global.mockDB.ContentBrief.findByIdAndUpdate(req.params.id, req.body);
    } else {
      await brief.save();
    }

    res.json({
      success: true,
      data: brief,
    });
  } catch (error) {
    console.error('Error updating content brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update content brief',
    });
  }
};

// Delete content brief
exports.deleteBrief = async (req, res) => {
  try {
    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.findById(req.params.id);
    } else {
      brief = await ContentBrief.findById(req.params.id);
    }

    if (!brief) {
      return res.status(404).json({
        success: false,
        error: 'Content brief not found',
      });
    }

    // Check ownership
    if (brief.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this content brief',
      });
    }

    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      await global.mockDB.ContentBrief.findByIdAndDelete(req.params.id);
    } else {
      await ContentBrief.findByIdAndDelete(req.params.id);
    }

    res.json({
      success: true,
      message: 'Content brief deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting content brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete content brief',
    });
  }
};





