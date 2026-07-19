import { useState, useEffect } from 'react';
import { fetchVersions, restoreVersion, deleteVersion } from '../../api/documentApi';
import Avatar from '../UI/Avatar';
import toast from 'react-hot-toast';

function VersionHistory({ documentId, onClose, onRestore }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    loadVersions();
  }, [documentId]);

  const loadVersions = async () => {
    try {
      setLoading(true);
      const data = await fetchVersions(documentId);
      setVersions(data);
    } catch (error) {
      toast.error('Failed to load version history');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (versionId) => {
    if (!window.confirm('Restore this version? Current changes will be saved as a new version first.')) return;
    try {
      setRestoring(versionId);
      const restoredDoc = await restoreVersion(documentId, versionId);
      onRestore(restoredDoc);
      toast.success('Document restored!');
      onClose();
    } catch (error) {
      toast.error('Failed to restore version');
    } finally {
      setRestoring(null);
    }
  };

  const handleDelete = async (e, versionId) => {
    e.stopPropagation();
    if (!window.confirm('Delete this version permanently? This cannot be undone.')) return;
    try {
      setDeleting(versionId);
      await deleteVersion(documentId, versionId);
      setVersions(prev => prev.filter(v => v._id !== versionId));
      toast.success('Version deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete version');
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-md max-h-[80vh] overflow-hidden flex flex-col">

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">
            🕐 Version History
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            </div>
          )}

          {!loading && versions.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">📄</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                No saved versions yet. Click "Save" in the editor to create one.
              </p>
            </div>
          )}

          {!loading && versions.length > 0 && (
            <div className="space-y-2">
              {versions.map((version) => (
                <div
                  key={version._id}
                  className="flex items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-800 transition group"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar name={version.editedBy?.name || ''} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                        {version.title || 'Untitled'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {version.editedBy?.name} • {formatDate(version.createdAt)}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 italic">
                        {version.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleRestore(version._id)}
                      disabled={restoring === version._id || deleting === version._id}
                      className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition disabled:opacity-50"
                    >
                      {restoring === version._id ? '...' : 'Restore'}
                    </button>

                    <button
                      onClick={(e) => handleDelete(e, version._id)}
                      disabled={restoring === version._id || deleting === version._id}
                      className="text-xs text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-7 h-7 rounded-lg flex items-center justify-center transition disabled:opacity-50"
                      title="Delete version"
                    >
                      {deleting === version._id ? (
                        <span className="w-3 h-3 border-2 border-gray-300 border-t-red-500 rounded-full animate-spin" />
                      ) : (
                        '🗑️'
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VersionHistory;