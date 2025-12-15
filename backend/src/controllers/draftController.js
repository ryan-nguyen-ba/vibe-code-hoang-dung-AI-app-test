const Draft = require('../models/Draft');
const { validationResult } = require('express-validator');

// Get all drafts for user
exports.getAllDrafts = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = { user: req.user.id };

    if (status) {
      query.status = status;
    }

    let drafts;
    if (global.usingMockDB && global.mockDB && global.mockDB.Draft) {
      drafts = await global.mockDB.Draft.find(query);
    } else {
      drafts = await Draft.find(query).populate('ideas').populate('contentBrief').sort({ createdAt: -1 });
    }

    // Filter by search if provided
    if (search) {
      const searchLower = search.toLowerCase();
      drafts = drafts.filter(d => 
        d.name.toLowerCase().includes(searchLower)
      );
    }

    res.json({
      success: true,
      data: drafts,
      count: drafts.length,
    });
  } catch (error) {
    console.error('Error fetching drafts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch drafts',
    });
  }
};

// Get single draft
exports.getDraft = async (req, res) => {
  try {
    let draft;
    if (global.usingMockDB && global.mockDB && global.mockDB.Draft) {
      draft = await global.mockDB.Draft.findById(req.params.id);
    } else {
      draft = await Draft.findById(req.params.id).populate('ideas').populate('contentBrief');
    }

    if (!draft) {
      return res.status(404).json({
        success: false,
        error: 'Draft not found',
      });
    }

    // Check ownership
    if (draft.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this draft',
      });
    }

    res.json({
      success: true,
      data: draft,
    });
  } catch (error) {
    console.error('Error fetching draft:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch draft',
    });
  }
};

// Create draft
exports.createDraft = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const draftData = {
      ...req.body,
      user: req.user.id,
    };

    let draft;
    if (global.usingMockDB && global.mockDB && global.mockDB.Draft) {
      draft = await global.mockDB.Draft.create(draftData);
    } else {
      draft = new Draft(draftData);
      await draft.save();
    }

    res.status(201).json({
      success: true,
      data: draft,
    });
  } catch (error) {
    console.error('Error creating draft:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create draft',
    });
  }
};

// Update draft
exports.updateDraft = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let draft;
    if (global.usingMockDB && global.mockDB && global.mockDB.Draft) {
      draft = await global.mockDB.Draft.findById(req.params.id);
    } else {
      draft = await Draft.findById(req.params.id);
    }

    if (!draft) {
      return res.status(404).json({
        success: false,
        error: 'Draft not found',
      });
    }

    // Check ownership
    if (draft.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this draft',
      });
    }

    // Update fields
    Object.assign(draft, req.body, { updatedAt: new Date() });

    if (global.usingMockDB && global.mockDB && global.mockDB.Draft) {
      await global.mockDB.Draft.findByIdAndUpdate(req.params.id, req.body);
    } else {
      await draft.save();
    }

    res.json({
      success: true,
      data: draft,
    });
  } catch (error) {
    console.error('Error updating draft:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update draft',
    });
  }
};

// Delete draft
exports.deleteDraft = async (req, res) => {
  try {
    let draft;
    if (global.usingMockDB && global.mockDB && global.mockDB.Draft) {
      draft = await global.mockDB.Draft.findById(req.params.id);
    } else {
      draft = await Draft.findById(req.params.id);
    }

    if (!draft) {
      return res.status(404).json({
        success: false,
        error: 'Draft not found',
      });
    }

    // Check ownership
    if (draft.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this draft',
      });
    }

    if (global.usingMockDB && global.mockDB && global.mockDB.Draft) {
      await global.mockDB.Draft.findByIdAndDelete(req.params.id);
    } else {
      await Draft.findByIdAndDelete(req.params.id);
    }

    res.json({
      success: true,
      message: 'Draft deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting draft:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete draft',
    });
  }
};








