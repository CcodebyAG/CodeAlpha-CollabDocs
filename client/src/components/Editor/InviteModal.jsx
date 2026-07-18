import { useState } from 'react';
import { addCollaborator, removeCollaborator } from '../../api/documentApi';
import Avatar from '../UI/Avatar';
import toast from 'react-hot-toast';

function InviteModal({ document, onClose, onUpdate, currentUserId }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [copied, setCopied] = useState(false);

  // Safer comparison — convert both to string
  const ownerId = document?.owner?._id?.toString() || document?.owner?.toString();
  const isOwner = ownerId === currentUserId?.toString();

  const docId = document?._id;

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      setLoading(true);
      const updated = await addCollaborator(docId, { email: email.trim(), role });
      onUpdate(updated);
      toast.success(`Invited ${email}!`);
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to invite');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (userId) => {
    if (!window.confirm('Remove this person from the document?')) return;
    try {
      setRemovingId(userId);
      const updated = await removeCollaborator(docId, userId);
      onUpdate(updated);
      toast.success('Access removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove');
    } finally {
      setRemovingId(null);
    }
  };

  const copyLink = () => {
    if (!docId) return;
    const link = `${window.location.origin}/editor/${docId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  console.log('=== INVITE DEBUG ===');
console.log('document:', document);
console.log('document.owner:', document?.owner);
console.log('currentUserId:', currentUserId);
console.log('ownerId:', ownerId);
console.log('isOwner:', isOwner);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-md max-h-[85vh] overflow-hidden flex flex-col">

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">
            Invite people
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">

          {/* Invite form — owner only */}
          {isOwner ? (
            <form onSubmit={handleInvite} className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Invite by email
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teammate@example.com"
                  className="flex-1 px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="px-2 text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg"
                >
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                  <option value="commenter">Commenter</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loading ? 'Inviting...' : 'Send Invite'}
              </button>
            </form>
          ) : (
            <p className="text-sm text-gray-400 dark:text-gray-500 italic mb-6">
              Only the document owner can invite people.
            </p>
          )}

          {/* Shareable link */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Or share link
            </label>
            <div className="flex gap-2">
              <input
                readOnly
                value={docId ? `${window.location.origin}/editor/${docId}` : 'Loading...'}
                className="flex-1 px-3 py-2.5 text-xs border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-lg truncate"
              />
              <button
                onClick={copyLink}
                disabled={!docId}
                className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition whitespace-nowrap disabled:opacity-50"
              >
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
              Note: person needs an account and access to view/edit
            </p>
          </div>

          {/* People with access */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-3">
              People with access
            </p>
            <div className="space-y-2">

              {/* Owner */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Avatar name={document?.owner?.name || 'Owner'} size="sm" />
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-white">
                      {document?.owner?.name || 'Loading...'}
                      {isOwner && <span className="text-gray-400 font-normal"> (you)</span>}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {document?.owner?.email || ''}
                    </p>
                  </div>
                </div>
                <span className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full font-medium">
                  Owner
                </span>
              </div>

              {/* Collaborators */}
              {document?.collaborators?.map((collab) => (
                <div key={collab.user?._id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={collab.user?.name || ''} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {collab.user?.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {collab.user?.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full font-medium capitalize">
                      {collab.role}
                    </span>
                    {isOwner && (
                      <button
                        onClick={() => handleRemove(collab.user?._id)}
                        disabled={removingId === collab.user?._id}
                        className="text-gray-300 hover:text-red-500 text-lg leading-none disabled:opacity-50"
                        title="Remove access"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {(!document?.collaborators || document.collaborators.length === 0) && (
                <p className="text-sm text-gray-400 dark:text-gray-500 italic">
                  No one else has access yet
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default InviteModal;