import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchDocuments,
  createDocument,
  deleteDocument
} from '../../api/documentApi';
import useAuthStore from '../../store/useAuthStore';
import Navbar from '../../components/Layout/Navbar';
import { AvatarGroup } from '../../components/UI/Avatar';
import toast from 'react-hot-toast';
import '../../styles/starfield.css';
import '../../styles/searchField.css';

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const data = await fetchDocuments();
      setDocuments(data);
    } catch (error) {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    setNewTitle('');
    setShowModal(true);
  };

  const handleCreateDocument = async () => {
    const title = newTitle.trim() || 'Untitled Document';
    try {
      setCreating(true);
      const newDoc = await createDocument({
        title,
        content: '',
      });
      toast.success('Document created!');
      setShowModal(false);
      navigate(`/editor/${newDoc._id}`);
    } catch (error) {
      toast.error('Failed to create document');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteDocument = async (e, docId) => {
    e.stopPropagation();
    if (!window.confirm('Delete this document?')) return;
    try {
      await deleteDocument(docId);
      setDocuments(prev => prev.filter(d => d._id !== docId));
      toast.success('Document deleted!');
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  // Filter documents by search
  const filtered = documents.filter(doc =>
    doc.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen relative dark:bg-gray-950">
      <div className="container">
        <div id="stars"></div>
        <div id="stars2"></div>
        <div id="stars3"></div>
      </div>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white dark:text-white">
              My Documents
            </h1>
            <p className="text-gray-300 dark:text-gray-400 mt-0.5">
              Welcome back, {user?.name}! 👋
            </p>
          </div>

          <button
            onClick={handleOpenModal}
            class="bg-cyan-950 text-cyan-400 border border-cyan-400 border-b-4 font-medium overflow-hidden relative px-4 py-2 rounded-md hover:brightness-150 hover:border-t-4 hover:border-b active:opacity-75 outline-none duration-300 group">
            <span className="text-lg mr-2 leading-none">+</span>
            <span class="bg-cyan-400 shadow-cyan-400 absolute top-[-150%] left-0 inline-flex w-80 h-1.25 rounded-md opacity-50 group-hover:top-[150%] duration-500 shadow-[0_0_10px_10px_rgba(0,0,0,0.3)]"></span>
            New Document
          </button>
        </div>

        {/* Search */}
        <div className="flex justify-center mb-6">
          <div className="search-outer-container">
            <div className="search-container">
              <div className="search__icon">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20">
                  <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z" />
                </svg>
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents..."
                className="search-input"
              />
            </div>
          </div>
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-3 w-3/4" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-2 w-full" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
              {search ? 'No documents found' : 'No documents yet'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-center max-w-xs">
              {search
                ? 'Try a different search term'
                : 'Create your first document and start collaborating'
              }
            </p>

          </div>
        )}

        {/* Documents grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((doc) => (
              <div
                key={doc._id}
                onClick={() => navigate(`/editor/${doc._id}`)}
                className="bg-linear-to-br from-[#0d1120] via-[#3a4b8a] to-[#0d1120] dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all group"
              >
                {/* Document icon */}
                <div className="text-2xl mb-3 flex">
                  
                  <h1 className="font-semibold text-center text-white dark:text-white text-xl leading-snug line-clamp-2 flex-1 group-hover:text-blue-600 transition">
                    {doc.title.toUpperCase() || 'Untitled Document'}
                    
                  </h1>
                  <button
                    onClick={(e) => handleDeleteDocument(e, doc._id)}
                    className="text-gray-300 pb-2 hover:text-red-500 opacity-0 group-hover:opacity-100 transition text-3xl leading-none shrink-0"
                  >
                    ×
                  </button>
                </div>

                {/* Title and delete */}
                

                {/* Last edited */}
                <p className="text-xs text-gray-200 dark:text-gray-500 mb-3">
                  Edited {formatDate(doc.updatedAt)}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-50 dark:border-gray-800">
                  <AvatarGroup
                    users={doc.collaborators || [{ name: doc.owner?.name }]}
                    max={3}
                    size="xs"
                  />
                  
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${doc.isPublic
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                    }`}>
                    {doc.isPublic ? 'Public' : 'Private'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Document Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              New Document
            </h2>
            <input
              type="text"
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !creating) handleCreateDocument();
              }}
              placeholder="Document title"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition mb-5"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateDocument}
                disabled={creating}
                className="bg-blue-600 text-white px-5 py-2 rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Format date helper
const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString();
};

export default Dashboard;