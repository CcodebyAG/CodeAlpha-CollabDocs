const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema(
  {
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
    },
    content: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      default: '',
    },
    editedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    message: {
      type: String,
      default: 'Auto-save',
    },
  },
  { timestamps: true }
);

const Version = mongoose.model('Version', versionSchema);
module.exports = Version;