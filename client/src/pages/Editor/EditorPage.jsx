import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchDocument, updateDocument, saveVersion } from '../../api/documentApi';
import useAuthStore from '../../store/useAuthStore';
import useThemeStore from '../../store/useThemeStore';
import TipTapEditor from '../../components/Editor/TipTapEditor';
import Avatar, { AvatarGroup } from '../../components/UI/Avatar';
import useSocket from '../../hooks/useSocket';
import toast from 'react-hot-toast';
import VersionHistory from '../../components/Editor/VersionHistory';
import AIPanel from '../../components/Editor/AIPanel';
import html2pdf from 'html2pdf.js';
import InviteModal from '../../components/Editor/InviteModal';

function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();

  const [documentData, setDocumentData] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  const socket = useSocket(id);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const typingTimeoutRef = useRef(null);

  const saveTimeoutRef = useRef(null);
  const editorInstanceRef = useRef(null);

  const [showHistory, setShowHistory] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    loadDocument();
  }, [id]);

  useEffect(() => {
    if (!socket) return;

    socket.on('user-joined', (joinedUser) => {
      setOnlineUsers(prev => {
        if (prev.find(u => u.id === joinedUser.id)) return prev;
        return [...prev, joinedUser];
      });
      toast.success(`${joinedUser.name} joined the document`);
    });

    socket.on('user-left', (leftUser) => {
      setOnlineUsers(prev => prev.filter(u => u.id !== leftUser.id));
    });

    socket.on('document-updated', ({ content: newContent, title: newTitle }) => {
      setContent(newContent);
      setTitle(newTitle);
      if (editorInstanceRef.current) {
        editorInstanceRef.current.commands.setContent(newContent);
      }
    });

    socket.on('user-typing', (typingUserData) => {
      setTypingUser(typingUserData.name);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => setTypingUser(null), 2000);
    });

    return () => {
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('document-updated');
      socket.off('user-typing');
    };
  }, [socket]);

  const loadDocument = async () => {
    try {
      setLoading(true);
      const data = await fetchDocument(id);
      setDocumentData(data);
      setTitle(data.title);
      setContent(data.content);
    } catch (error) {
      console.log('Load document error:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to load document');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const autoSave = useCallback((newTitle, newContent) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        setSaving(true);
        await updateDocument(id, { title: newTitle, content: newContent });
        setLastSaved(new Date());
      } catch (error) {
        toast.error('Failed to save');
      } finally {
        setSaving(false);
      }
    }, 1500);
  }, [id]);

const handleTitleChange = (e) => {
  const newTitle = e.target.value;
  const upperTitle = newTitle.toUpperCase(); // fixed: capital T to match declaration
  setTitle(upperTitle);
  autoSave(upperTitle, content);
};

  const handleContentChange = (newContent) => {
    setContent(newContent);
    autoSave(title, newContent);

    if (socket) {
      socket.emit('document-change', {
        documentId: id,
        content: newContent,
        title,
        user: { id: user?._id, name: user?.name },
      });
      socket.emit('typing', { documentId: id, user: { name: user?.name } });
    }
  };

  const handleManualSave = async () => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    try {
      setSaving(true);
      await updateDocument(id, { title, content });
      await saveVersion(id, { title, content, message: 'Manual save' });
      setLastSaved(new Date());
      toast.success('Document saved!');
    } catch (error) {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  // Uses the browser's global `document` (DOM) — correct here, do NOT rename this usage
  const handleExportPDF = () => {
    const element = document.querySelector('.tiptap-content');
    if (!element) {
      toast.error('Nothing to export');
      return;
    }

    const opt = {
      margin: 0.5,
      filename: `${title || 'document'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
    };

    toast.loading('Generating PDF...', { id: 'pdf' });
    html2pdf().set(opt).from(element).save().then(() => {
      toast.success('PDF downloaded!', { id: 'pdf' });
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">Loading document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">

      <div className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between px-4 md:px-6 py-3 gap-3">

          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-white text-center w-48 rounded-2xl h-14 relative text-black dark:bg-gray-900 text-xl font-semibold group overflow-hidden"
              type="button"
              title="Back to dashboard"
            >
              <div
                className="bg-green-400 rounded-xl h-12 w-12 flex items-center justify-center absolute left-1 top-1 group-hover:w-44 z-10 duration-500"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 1024 1024"
                  height="25px"
                  width="25px"
                  className="shrink-0"
                >
                  <path
                    d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                    fill="#000000"
                  ></path>
                  <path
                    d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                    fill="#000000"
                  ></path>
                </svg>
              </div>
            </button>
            <input
              type="text"
              value={title}
              onChange={handleTitleChange}
              placeholder="Untitled"
              className="text-lg font-semibold text-center text-gray-900 dark:text-white border-none outline-none focus:ring-0 flex-1 min-w-0 truncate"
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">

            {/* Save status */}
            <span className="text-xs text-gray-400 dark:text-gray-500 hidden sm:block">
              {saving ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
                  Saving...
                </span>
              ) : lastSaved ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                  Saved
                </span>
              ) : null}
            </span>

            {/* Invite button */}
            <button
              onClick={() => setShowInvite(true)}
              class="group relative  py-3 rounded-md bg-black text-cyan-400 font-bold tracking-widest uppercase text-sm border border-cyan-500/50 hover:border-cyan-500 transition-all duration-300 ease-in-out hover:text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)] hover:shadow-[0_0_35px_rgba(34,211,238,0.45)] active:translate-y-1 active:shadow-[0_0_15px_rgba(34,211,238,0.45)] active:scale-[0.98]"
            >
              <span class="flex items-center gap-3 relative z-10">
                <svg
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  class="w-2 h-2 transition-transform duration-300 group-hover:scale-125"
                >
                </svg>
                👥 Invite
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  class="w-4 h-4 transition-all duration-300 group-hover:-rotate-45 group-hover:scale-150"
                >
                  <path d="M12 2v20m0-20L4 12m8-10l8 10"></path>
                </svg>
              </span>
              <div
                class="absolute inset-0 -z-10 bg-linear-to-r from-cyan-600/25 to-blue-600/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl rounded-md"
              ></div>
              <div
                class="absolute -inset-1 -z-10 bg-linear-to-r from-cyan-600 to-blue-600 opacity-20 group-hover:opacity-30 blur-xl rounded-md transition-all duration-300 group-hover:blur-2xl"
              ></div>
            </button>

            {/* AI Enhancer button */}
            <button
              onClick={() => setShowAI(true)}
              className="group relative outline-0 bg-sky-200 [--sz-btn:43px] [--space:calc(var(--sz-btn)/5.5)] [--gen-sz:calc(var(--space)*2)] [--sz-text:calc(var(--sz-btn)-var(--gen-sz))] h-(--sz-btn) w-(--sz-btn) border border-solid border-transparent rounded-xl flex items-center justify-center aspect-square cursor-pointer transition-transform duration-200 active:scale-[0.95] bg-[linear-gradient(45deg,#efad21,#ffd60f)] [box-shadow:#3c40434d_0_1px_2px_0,#3c404326_0_2px_6px_2px,#0000004d_0_30px_60px_-30px,#34343459_0_-2px_6px_0_inset]"
            >
              <svg
                class="animate-pulse absolute z-10 overflow-visible transition-all duration-300 text-[#ffea50] group-hover:text-white top-[calc(var(--sz-text)/7)] left-[calc(var(--sz-text)/7)] h-(--gen-sz) w-(--gen-sz) group-hover:h-(--sz-text) group-hover:w-(--sz-text) group-hover:left-[calc(var(--sz-text)/4)] group-hover:top-[calc(calc(var(--gen-sz))/2)]"
                stroke="none"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813A3.75 3.75 0 007.466 7.89l.813-2.846A.75.75 0 019 4.5zM18 1.5a.75.75 0 01.728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 010 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 01-1.456 0l-.258-1.036a2.625 2.625 0 00-1.91-1.91l-1.036-.258a.75.75 0 010-1.456l1.036-.258a2.625 2.625 0 001.91-1.91l.258-1.036A.75.75 0 0118 1.5zM16.5 15a.75.75 0 01.712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 010 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 01-1.422 0l-.395-1.183a1.5 1.5 0 00-.948-.948l-1.183-.395a.75.75 0 010-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0116.5 15z"
                ></path>
              </svg>
              <span
                class="[font-size:var(--sz-text)] font-extrabold leading-none text-white transition-all duration-200 group-hover:opacity-0"
              >AI</span
              >
            </button>        

            {/* Typing indicator */}
            {typingUser && (
              <span className="text-xs text-gray-400 italic hidden md:block">
                {typingUser} is typing...
              </span>
            )}

            {/* Online users */}
            {onlineUsers.length > 0 && (
              <AvatarGroup users={onlineUsers} max={4} size="xs" />
            )}

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-black hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>

            {/* Version history */}
            <button
              onClick={() => setShowHistory(true)}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition flex items-center gap-1"
              title="Version history"
            >
              🕐 <span className="hidden sm:inline">History</span>
            </button>

            {/* Export PDF */}
            <button
              onClick={handleExportPDF}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 px-2 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition flex items-center gap-1"
              title="Export as PDF"
            >
              📄 <span className="hidden sm:inline">Export</span>
            </button>

            {/* Manual save */}
            <button
              onClick={handleManualSave}
              className="text-sm bg-blue-600 text-white px-3 md:px-4 py-1.5 rounded-lg hover:bg-blue-700 transition"
            >
              Save
            </button>

          </div>
        </div>
      </div>

      <TipTapEditor
        content={content}
        onChange={handleContentChange}
        editable={true}
        onEditorReady={(editorInstance) => { editorInstanceRef.current = editorInstance; }}
      />

      {showInvite && (
        <InviteModal
          document={documentData}
          onClose={() => setShowInvite(false)}
          onUpdate={(updatedDoc) => setDocumentData(updatedDoc)}
          currentUserId={user?._id}
        />
      )}

      {showHistory && (
        <VersionHistory
          documentId={id}
          onClose={() => setShowHistory(false)}
          onRestore={(restoredDoc) => {
            setTitle(restoredDoc.title);
            setContent(restoredDoc.content);
            if (editorInstanceRef.current) {
              editorInstanceRef.current.commands.setContent(restoredDoc.content);
            }
          }}
        />
      )}

      {showAI && (
        <AIPanel
          editor={editorInstanceRef.current}
          content={content}
          onClose={() => setShowAI(false)}
        />
      )}

    </div>
  );
}

export default EditorPage;