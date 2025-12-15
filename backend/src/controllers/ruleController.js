const Rule = require('../models/Rule');
const { validationResult } = require('express-validator');

// Get all rules for user
exports.getAllRules = async (req, res) => {
  try {
    const { status, monitor, search } = req.query;
    let query = { user: req.user.id };

    if (status) {
      query.status = status;
    }
    if (monitor) {
      query.monitor = monitor;
    }

    let rules;
    if (global.usingMockDB && global.mockDB && global.mockDB.Rule) {
      rules = await global.mockDB.Rule.find(query);
    } else {
      rules = await Rule.find(query).sort({ createdAt: -1 });
    }

    // Filter by search if provided
    if (search) {
      const searchLower = search.toLowerCase();
      rules = rules.filter(r => 
        r.name.toLowerCase().includes(searchLower) ||
        (r.description && r.description.toLowerCase().includes(searchLower))
      );
    }

    res.json({
      success: true,
      data: rules,
      count: rules.length,
    });
  } catch (error) {
    console.error('Error fetching rules:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch rules',
    });
  }
};

// Get single rule
exports.getRule = async (req, res) => {
  try {
    let rule;
    if (global.usingMockDB && global.mockDB && global.mockDB.Rule) {
      rule = await global.mockDB.Rule.findById(req.params.id);
    } else {
      rule = await Rule.findById(req.params.id);
    }

    if (!rule) {
      return res.status(404).json({
        success: false,
        error: 'Rule not found',
      });
    }

    // Check ownership
    if (rule.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this rule',
      });
    }

    res.json({
      success: true,
      data: rule,
    });
  } catch (error) {
    console.error('Error fetching rule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch rule',
    });
  }
};

// Create rule
exports.createRule = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const ruleData = {
      ...req.body,
      user: req.user.id,
    };

    let rule;
    if (global.usingMockDB && global.mockDB && global.mockDB.Rule) {
      rule = await global.mockDB.Rule.create(ruleData);
    } else {
      rule = new Rule(ruleData);
      await rule.save();
    }

    res.status(201).json({
      success: true,
      data: rule,
    });
  } catch (error) {
    console.error('Error creating rule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create rule',
    });
  }
};

// Update rule
exports.updateRule = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let rule;
    if (global.usingMockDB && global.mockDB && global.mockDB.Rule) {
      rule = await global.mockDB.Rule.findById(req.params.id);
    } else {
      rule = await Rule.findById(req.params.id);
    }

    if (!rule) {
      return res.status(404).json({
        success: false,
        error: 'Rule not found',
      });
    }

    // Check ownership
    if (rule.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this rule',
      });
    }

    // Update fields
    Object.assign(rule, req.body, { updatedAt: new Date() });

    if (global.usingMockDB && global.mockDB && global.mockDB.Rule) {
      await global.mockDB.Rule.findByIdAndUpdate(req.params.id, req.body);
    } else {
      await rule.save();
    }

    res.json({
      success: true,
      data: rule,
    });
  } catch (error) {
    console.error('Error updating rule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update rule',
    });
  }
};

// Delete rule
exports.deleteRule = async (req, res) => {
  try {
    let rule;
    if (global.usingMockDB && global.mockDB && global.mockDB.Rule) {
      rule = await global.mockDB.Rule.findById(req.params.id);
    } else {
      rule = await Rule.findById(req.params.id);
    }

    if (!rule) {
      return res.status(404).json({
        success: false,
        error: 'Rule not found',
      });
    }

    // Check ownership
    if (rule.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this rule',
      });
    }

    if (global.usingMockDB && global.mockDB && global.mockDB.Rule) {
      await global.mockDB.Rule.findByIdAndDelete(req.params.id);
    } else {
      await Rule.findByIdAndDelete(req.params.id);
    }

    res.json({
      success: true,
      message: 'Rule deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting rule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete rule',
    });
  }
};








