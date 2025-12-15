const DerivativeVersion = require('../models/DerivativeVersion');

/**
 * Version Controller
 * Handles version management for derivatives
 */

/**
 * @route   POST /api/versions
 * @desc    Save a new version
 * @access  Private
 */
exports.saveVersion = async (req, res) => {
  try {
    const { brief_id, pack_id, derivatives, note } = req.body;
    const userId = req.user._id || req.user.id;

    if (!derivatives || Object.keys(derivatives).length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Derivatives are required',
      });
    }

    // Get latest version number
    let latestVersion = 0;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeVersion) {
      const versions = await global.mockDB.DerivativeVersion.find({
        user: userId,
        brief_id: brief_id || null,
        pack_id: pack_id || null,
      });
      if (versions.length > 0) {
        latestVersion = Math.max(...versions.map(v => v.version_number || 0));
      }
    } else {
      const versions = await DerivativeVersion.find({
        user: userId,
        brief_id: brief_id || null,
        pack_id: pack_id || null,
      }).sort({ version_number: -1 }).limit(1);
      if (versions.length > 0) {
        latestVersion = versions[0].version_number || 0;
      }
    }

    const versionData = {
      user: userId,
      brief_id: brief_id || null,
      pack_id: pack_id || null,
      version_number: latestVersion + 1,
      derivatives: derivatives,
      note: note || null,
      created_by: userId,
    };

    let version;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeVersion) {
      version = await global.mockDB.DerivativeVersion.create(versionData);
    } else {
      version = new DerivativeVersion(versionData);
      await version.save();
    }

    res.json({
      success: true,
      data: version,
      message: 'Version saved successfully',
    });
  } catch (error) {
    console.error('Error saving version:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to save version',
    });
  }
};

/**
 * @route   GET /api/versions
 * @desc    Get all versions for a brief or pack
 * @access  Private
 */
exports.getVersions = async (req, res) => {
  try {
    const { brief_id, pack_id } = req.query;
    const userId = req.user._id || req.user.id;

    const query = { user: userId };
    if (brief_id) query.brief_id = brief_id;
    if (pack_id) query.pack_id = pack_id;

    let versions;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeVersion) {
      versions = await global.mockDB.DerivativeVersion.find(query);
    } else {
      versions = await DerivativeVersion.find(query)
        .sort({ version_number: -1 })
        .limit(10);
    }

    res.json({
      success: true,
      data: versions,
      count: versions.length,
    });
  } catch (error) {
    console.error('Error fetching versions:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch versions',
    });
  }
};

/**
 * @route   GET /api/versions/:id
 * @desc    Get a specific version
 * @access  Private
 */
exports.getVersionById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;

    let version;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeVersion) {
      version = await global.mockDB.DerivativeVersion.findById(id);
    } else {
      version = await DerivativeVersion.findById(id);
    }

    if (!version) {
      return res.status(404).json({
        success: false,
        error: 'Version not found',
      });
    }

    // Check ownership
    if (version.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this version',
      });
    }

    res.json({
      success: true,
      data: version,
    });
  } catch (error) {
    console.error('Error fetching version:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch version',
    });
  }
};

/**
 * @route   DELETE /api/versions/:id
 * @desc    Delete a version
 * @access  Private
 */
exports.deleteVersion = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id || req.user.id;

    let version;
    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeVersion) {
      version = await global.mockDB.DerivativeVersion.findById(id);
    } else {
      version = await DerivativeVersion.findById(id);
    }

    if (!version) {
      return res.status(404).json({
        success: false,
        error: 'Version not found',
      });
    }

    // Check ownership
    if (version.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this version',
      });
    }

    if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeVersion) {
      await global.mockDB.DerivativeVersion.findByIdAndDelete(id);
    } else {
      await DerivativeVersion.findByIdAndDelete(id);
    }

    res.json({
      success: true,
      message: 'Version deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting version:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete version',
    });
  }
};


