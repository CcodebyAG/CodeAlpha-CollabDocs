const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/documentController');

const { protect } = require('../middleware/auth');

router.route('/')
  .get(protect, getDocuments)
  .post(protect, createDocument);

router.route('/:id')
  .get(protect, getDocument)
  .put(protect, updateDocument)
  .delete(protect, deleteDocument);

router.route('/:id/versions')
  .get(protect, getVersions)
  .post(protect, saveVersion)
  

router.put('/:id/versions/:versionId/restore', protect, restoreVersion);
router.delete('/:id/versions/:versionId', protect, deleteVersion);

router.post('/:id/collaborators', protect, addCollaborator);
router.delete('/:id/collaborators/:userId', protect, removeCollaborator);

module.exports = router;