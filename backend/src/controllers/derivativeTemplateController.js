const DerivativeTemplate = require('../models/DerivativeTemplate');

/**
 * @route   GET /api/derivative-templates
 * @desc    Get all derivative templates (user's templates + default templates)
 * @access  Public
 */
exports.getAllTemplates = async (req, res) => {
  try {
    const { platform, include_defaults = 'true' } = req.query;
    const userId = req.user?.id || req.user?._id || '507f1f77bcf86cd799439011'; // Mock user ID

    let query = { is_active: true };

    // Filter by platform if provided
    if (platform) {
      query.platform = platform;
    }

    let templates = [];

    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
      // Get user templates
      const userTemplates = await global.mockDB.DerivativeTemplate.find({
        ...query,
        user: userId,
        is_default: false,
      });

      // Get default templates if requested
      let defaultTemplates = [];
      if (include_defaults === 'true') {
        defaultTemplates = await global.mockDB.DerivativeTemplate.find({
          ...query,
          is_default: true,
        });
      }

      templates = [...userTemplates, ...defaultTemplates];
    } else {
      // Get user templates
      const userTemplates = await DerivativeTemplate.find({
        ...query,
        user: userId,
        is_default: false,
      });

      // Get default templates if requested
      let defaultTemplates = [];
      if (include_defaults === 'true') {
        defaultTemplates = await DerivativeTemplate.find({
          ...query,
          is_default: true,
        });
      }

      templates = [...userTemplates, ...defaultTemplates];
    }

    res.json({
      success: true,
      data: templates,
      count: templates.length,
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch derivative templates',
    });
  }
};

/**
 * @route   GET /api/derivative-templates/:id
 * @desc    Get a single derivative template by ID
 * @access  Public
 */
exports.getTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    let template;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
      template = await global.mockDB.DerivativeTemplate.findById(id);
    } else {
      template = await DerivativeTemplate.findById(id);
    }

    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Derivative template not found',
      });
    }

    res.json({
      success: true,
      data: template,
    });
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch derivative template',
    });
  }
};

/**
 * @route   POST /api/derivative-templates
 * @desc    Create a new derivative template
 * @access  Public
 */
exports.createTemplate = async (req, res) => {
  try {
    const { name, description, prompt, output_format, platform, variables } = req.body;
    const userId = req.user?.id || req.user?._id || '507f1f77bcf86cd799439011'; // Mock user ID

    // Validation
    if (!name || !prompt) {
      return res.status(400).json({
        success: false,
        error: 'Name and prompt are required',
      });
    }

    if (!output_format) {
      return res.status(400).json({
        success: false,
        error: 'Output format is required',
      });
    }

    const templateData = {
      name,
      description: description || '',
      prompt,
      output_format,
      platform: platform || output_format,
      variables: variables || [],
      user: userId,
      is_default: false,
      is_active: true,
      usage_count: 0,
    };

    let template;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
      template = await global.mockDB.DerivativeTemplate.create(templateData);
    } else {
      template = new DerivativeTemplate(templateData);
      await template.save();
    }

    res.status(201).json({
      success: true,
      data: template,
      message: 'Derivative template created successfully',
    });
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create derivative template',
    });
  }
};

/**
 * @route   PUT /api/derivative-templates/:id
 * @desc    Update a derivative template
 * @access  Public
 */
exports.updateTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, prompt, output_format, platform, variables, is_active } = req.body;
    const userId = req.user?.id || req.user?._id || '507f1f77bcf86cd799439011'; // Mock user ID

    let template;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
      template = await global.mockDB.DerivativeTemplate.findById(id);
    } else {
      template = await DerivativeTemplate.findById(id);
    }

    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Derivative template not found',
      });
    }

    // Check ownership (users can't edit default templates)
    if (template.is_default && template.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Cannot edit default templates',
      });
    }

    // Check ownership for user templates
    if (!template.is_default && template.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this template',
      });
    }

    // Update fields
    if (name !== undefined) template.name = name;
    if (description !== undefined) template.description = description;
    if (prompt !== undefined) template.prompt = prompt;
    if (output_format !== undefined) template.output_format = output_format;
    if (platform !== undefined) template.platform = platform;
    if (variables !== undefined) template.variables = variables;
    if (is_active !== undefined) template.is_active = is_active;

    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
      if (template._id) {
        await global.mockDB.DerivativeTemplate.findByIdAndUpdate(template._id, template);
      }
    } else {
      await template.save();
    }

    res.json({
      success: true,
      data: template,
      message: 'Derivative template updated successfully',
    });
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update derivative template',
    });
  }
};

/**
 * @route   DELETE /api/derivative-templates/:id
 * @desc    Delete a derivative template
 * @access  Public
 */
exports.deleteTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || req.user?._id || '507f1f77bcf86cd799439011'; // Mock user ID

    let template;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
      template = await global.mockDB.DerivativeTemplate.findById(id);
    } else {
      template = await DerivativeTemplate.findById(id);
    }

    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Derivative template not found',
      });
    }

    // Cannot delete default templates
    if (template.is_default) {
      return res.status(403).json({
        success: false,
        error: 'Cannot delete default templates',
      });
    }

    // Check ownership
    if (template.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this template',
      });
    }

    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
      await global.mockDB.DerivativeTemplate.findByIdAndDelete(id);
    } else {
      await DerivativeTemplate.findByIdAndDelete(id);
    }

    res.json({
      success: true,
      message: 'Derivative template deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete derivative template',
    });
  }
};


