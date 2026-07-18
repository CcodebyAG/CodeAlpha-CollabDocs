const Document = require('../models/Document');
const Version = require('../models/Version');
const User = require('../models/User');

// GET all documents
const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({
      $or: [
        { owner: req.user._id },
        { 'collaborators.user': req.user._id },
      ],
    })
      .populate('owner', 'name email avatar')
      .populate('collaborators.user', 'name email avatar')
      .populate('lastEditedBy', 'name')
      .sort({ updatedAt: -1 });

    res.json(documents);
  } catch (error) {
    next(error);
  }
};

// GET single document
const getDocument = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('collaborators.user', 'name email avatar')
      .populate('lastEditedBy', 'name');

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    // Check access
    const isOwner = document.owner._id.toString() === req.user._id.toString();
    const isCollaborator = document.collaborators.some(
      c => c.user._id.toString() === req.user._id.toString()
    );

    if (!isOwner && !isCollaborator && !document.isPublic) {
      res.status(403);
      throw new Error('Not authorized to access this document');
    }

    res.json(document);
  } catch (error) {
    next(error);
  }
};

// CREATE document
const createDocument = async (req, res, next) => {
  try {
    const { title, content, emoji } = req.body;

    const document = await Document.create({
      title: title || 'Untitled Document',
      content: content || '',
      emoji: emoji || '📄',
      owner: req.user._id,
      lastEditedBy: req.user._id,
    });

    const populated = await Document.findById(document._id)
      .populate('owner', 'name email avatar');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// UPDATE document
const updateDocument = async (req, res, next) => {
  try {
    const { title, content, emoji, isPublic } = req.body;

    const document = await Document.findById(req.params.id);

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    // Check if user can edit
    const isOwner = document.owner.toString() === req.user._id.toString();
    const isEditor = document.collaborators.some(
      c => c.user.toString() === req.user._id.toString() && c.role === 'editor'
    );

    if (!isOwner && !isEditor) {
      res.status(403);
      throw new Error('Not authorized to edit this document');
    }

    // Update fields
    if (title !== undefined) document.title = title;
    if (content !== undefined) document.content = content;
    if (emoji !== undefined) document.emoji = emoji;
    if (isPublic !== undefined) document.isPublic = isPublic;
    document.lastEditedBy = req.user._id;

    await document.save();

    // Emit real-time update
    const io = req.app.get('io');
    io.to(`document:${document._id}`).emit('document-updated', {
      title: document.title,
      content: document.content,
      lastEditedBy: req.user.name,
    });

    res.json(document);
  } catch (error) {
    next(error);
  }
};

// DELETE document
const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    if (document.owner.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only owner can delete this document');
    }

    await document.deleteOne();
    await Version.deleteMany({ document: req.params.id });

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// GET version history
const getVersions = async (req, res, next) => {
  try {
    const versions = await Version.find({ document: req.params.id })
      .populate('editedBy', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(versions);
  } catch (error) {
    next(error);
  }
};

// SAVE version
const saveVersion = async (req, res, next) => {
  try {
    const { content, title, message } = req.body;
    const document = await Document.findById(req.params.id);

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    const version = await Version.create({
      document: req.params.id,
      content: content || document.content,
      title: title || document.title,
      editedBy: req.user._id,
      message: message || 'Manual save',
    });

    res.status(201).json(version);
  } catch (error) {
    next(error);
  }
};

// RESTORE version
const restoreVersion = async (req, res, next) => {
  try {
    const version = await Version.findById(req.params.versionId);

    if (!version) {
      res.status(404);
      throw new Error('Version not found');
    }

    const document = await Document.findById(req.params.id);

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    // Save current as version before restoring
    await Version.create({
      document: document._id,
      content: document.content,
      title: document.title,
      editedBy: req.user._id,
      message: 'Before restore',
    });

    // Restore
    document.content = version.content;
    document.title = version.title;
    document.lastEditedBy = req.user._id;
    await document.save();

    res.json(document);
  } catch (error) {
    next(error);
  }
};

// DELETE version
const deleteVersion = async (req, res, next) => {
  try {
    const version = await Version.findById(req.params.versionId);

    if (!version) {
      res.status(404);
      throw new Error('Version not found');
    }

    // Verify the version belongs to this document
    if (version.document.toString() !== req.params.id) {
      res.status(400);
      throw new Error('Version does not belong to this document');
    }

    // Check user has access to the document (owner or editor)
    const document = await Document.findById(req.params.id);
    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    const isOwner = document.owner.toString() === req.user._id.toString();
    if (!isOwner) {
      res.status(403);
      throw new Error('Only the document owner can delete versions');
    }

    await version.deleteOne();

    res.json({ message: 'Version deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const addCollaborator = async (req, res, next) => {
  try {
    const { email, role } = req.body;
    const document = await Document.findById(req.params.id);

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }
    if (document.owner.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only owner can share this document');
    }

    const userToAdd = await User.findOne({ email });
    if (!userToAdd) {
      res.status(404);
      throw new Error('No user found with this email');
    }

    if (userToAdd._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot invite yourself');
    }

    const alreadyAdded = document.collaborators.some(
      c => c.user.toString() === userToAdd._id.toString()
    );
    if (alreadyAdded) {
      res.status(400);
      throw new Error('User already has access to this document');
    }

    document.collaborators.push({ user: userToAdd._id, role: role || 'editor' });
    await document.save();

    const updated = await Document.findById(document._id)
      .populate('owner', 'name email')
      .populate('collaborators.user', 'name email');

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// REMOVE collaborator
const removeCollaborator = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }
    if (document.owner.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only owner can remove collaborators');
    }

    document.collaborators = document.collaborators.filter(
      c => c.user.toString() !== req.params.userId
    );
    await document.save();

    const updated = await Document.findById(document._id)
      .populate('owner', 'name email')
      .populate('collaborators.user', 'name email');

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
  getVersions,
  saveVersion,
  restoreVersion,
  deleteVersion,
  addCollaborator,
  removeCollaborator,
};