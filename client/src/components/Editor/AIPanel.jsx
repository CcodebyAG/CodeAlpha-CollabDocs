import { useState } from 'react';
import { improveText, summarizeDocument, continueWriting } from '../../api/aiApi';
import toast from 'react-hot-toast';

function AIPanel({ editor, content, onClose }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [activeAction, setActiveAction] = useState('');

  const getSelectedText = () => {
    if (!editor) return '';
    const { from, to } = editor.state.selection;
    return editor.state.doc.textBetween(from, to, ' ');
  };

  const handleImprove = async () => {
    const selected = getSelectedText();
    if (!selected) {
      toast.error('Please select some text first');
      return;
    }
    try {
      setLoading(true);
      setActiveAction('improve');
      const data = await improveText(selected);
      setResult(data.result);
    } catch (error) {
      toast.error('AI request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSummarize = async () => {
    try {
      setLoading(true);
      setActiveAction('summarize');
      const data = await summarizeDocument(content);
      setResult(data.result);
    } catch (error) {
      toast.error('AI request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    try {
      setLoading(true);
      setActiveAction('continue');
      const data = await continueWriting(content);
      setResult(data.result);
    } catch (error) {
      toast.error('AI request failed');
    } finally {
      setLoading(false);
    }
  };

  const applyResult = () => {
    if (activeAction === 'improve') {
      const { from, to } = editor.state.selection;
      editor.chain().focus().deleteRange({ from, to }).insertContent(result).run();
    } else {
      editor.chain().focus('end').insertContent(' ' + result).run();
    }
    setResult('');
    toast.success('Applied!');
  };

  return (
    <div className="fixed right-4 top-20 bottom-4 w-full sm:w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 z-40 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
        <h3 className="text-sm font-bold text-gray-800 dark:text-white flex items-center gap-1.5">
          ✨ AI Assistant
        </h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
      </div>

      <div className="p-4 space-y-2">
        <button
          onClick={handleImprove}
          disabled={loading}
          className="w-full text-left text-sm px-3 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:text-gray-200 dark:hover:bg-blue-900/30 transition disabled:opacity-50"
        >
          🪄 Improve selected text
        </button>
        <button
          onClick={handleSummarize}
          disabled={loading}
          className="w-full text-left text-sm px-3 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:text-gray-200 dark:hover:bg-blue-900/30 transition disabled:opacity-50"
        >
          📋 Summarize document
        </button>
        <button
          onClick={handleContinue}
          disabled={loading}
          className="w-full text-left text-sm px-3 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:text-gray-200 dark:hover:bg-blue-900/30 transition disabled:opacity-50"
        >
          ✍️ Continue writing
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4">
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <div className="w-6 h-6 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
            <p className="text-xs text-gray-400">Drafting response in 10s...
            </p>
          </div>
        )}

        {!loading && result && (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 mb-4">
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
              {result}
            </p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={applyResult}
                className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition"
              >
                Apply
              </button>
              <button
                onClick={() => setResult('')}
                className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                Discard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AIPanel;