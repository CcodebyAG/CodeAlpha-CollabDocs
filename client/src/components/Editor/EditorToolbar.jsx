import { useState, useRef } from 'react';

function EditorToolbar({ editor }) {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const fileInputRef = useRef(null);

  if (!editor) return null;

  const colors = ['#111827', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];

  const addImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      editor.chain().focus().setImage({ src: event.target.result }).run();
    };
    reader.readAsDataURL(file);
  };

  const insertTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  const buttons = [
    {
      icon: '↶',
      title: 'Undo',
      action: () => editor.chain().focus().undo().run(),
      isActive: false,
      disabled: !editor.can().undo(),
    },
        {
      icon: '↷',
      title: 'Redo',
      action: () => editor.chain().focus().redo().run(),
      isActive: false,
      disabled: !editor.can().redo(),
    },
    { type: 'divider' },
        {
      icon: '⇤',
      title: 'Align Left',
      action: () => editor.chain().focus().setTextAlign('left').run(),
      isActive: editor.isActive({ textAlign: 'left' }),
    },
    {
      icon: '⇔',
      title: 'Align Center',
      action: () => editor.chain().focus().setTextAlign('center').run(),
      isActive: editor.isActive({ textAlign: 'center' }),
    },
    {
      icon: '⇥',
      title: 'Align Right',
      action: () => editor.chain().focus().setTextAlign('right').run(),
      isActive: editor.isActive({ textAlign: 'right' }),
    },
    {
      icon: 'B',
      title: 'Bold',
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive('bold'),
      style: 'font-bold',
    },
    {
      icon: 'I',
      title: 'Italic',
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive('italic'),
      style: 'italic',
    },
    {
      icon: 'U',
      title: 'Underline',
      action: () => editor.chain().focus().toggleUnderline().run(),
      isActive: editor.isActive('underline'),
      style: 'underline',
    },
    { type: 'divider' },
    {
      icon: 'H1',
      title: 'Heading 1',
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      isActive: editor.isActive('heading', { level: 1 }),
    },
    {
      icon: 'H2',
      title: 'Heading 2',
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: editor.isActive('heading', { level: 2 }),
    },
    {
      icon: 'H3',
      title: 'Heading 3',
      action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      isActive: editor.isActive('heading', { level: 3 }),
    },
    { type: 'divider' },
    {
      icon: '•',
      title: 'Bullet List',
      action: () => editor.chain().focus().toggleBulletList().run(),
      isActive: editor.isActive('bulletList'),
    },
    {
      icon: '1.',
      title: 'Numbered List',
      action: () => editor.chain().focus().toggleOrderedList().run(),
      isActive: editor.isActive('orderedList'),
    },
    {
      icon: '"',
      title: 'Blockquote',
      action: () => editor.chain().focus().toggleBlockquote().run(),
      isActive: editor.isActive('blockquote'),
    },
    {
      icon: '</>',
      title: 'Code Block',
      action: () => editor.chain().focus().toggleCodeBlock().run(),
      isActive: editor.isActive('codeBlock'),
    },
    { type: 'divider' },
    {
      icon: '🖍️',
      title: 'Highlight',
      action: () => editor.chain().focus().toggleHighlight().run(),
      isActive: editor.isActive('highlight'),
    },
    {
      icon: '🔗',
      title: 'Link',
      action: () => {
        const url = window.prompt('Enter URL:');
        if (url) {
          editor.chain().focus().setLink({ href: url }).run();
        }
      },
      isActive: editor.isActive('link'),
    },
    {type :'divider'},
    {
      icon: '📊',
      title: 'Insert Table',
      action: insertTable,
      isActive: editor.isActive('table'),
    },
    {
      icon: '🖼️',
      title: 'Insert Image',
      action: () => fileInputRef.current?.click(),
      isActive: false,
    },

  ];

  return (
    <div className="flex items-center gap-0.5 px-3 py-2 border rounded-lg border-gray-400 dark:border-gray-800 overflow-x-auto sticky top-14.25 bg-white dark:bg-gray-900 z-30">
      {buttons.map((btn, index) => {
        if (btn.type === 'divider') {
          return (
            <div
              key={index}
              className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-1 shrink-0"
            />
          );
        }
        return (
          <button
            key={index}
            onClick={btn.action}
            title={btn.title}
            className={`
              min-w-7 h-7 px-1.5 rounded flex items-center justify-center
              text-sm font-medium transition shrink-0 
              ${btn.style || ''}
              ${btn.isActive
                ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }
            `}
          >
            {btn.icon}
          </button>
        );

      })}
            {/* Text color picker */}
      <div className="relative shrink-0">
        <button
          onClick={() => setShowColorPicker(!showColorPicker)}
          title="Text Color"
          className="min-w-7 h-7 px-1.5 rounded flex items-center justify-center text-xs font-medium transition text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          🎨
        </button>
        {showColorPicker && (
          <div className="absolute top-9 left-0 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-2 flex gap-1.5 z-100">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => {
                  editor.chain().focus().setColor(color).run();
                  setShowColorPicker(false);
                }}
                className="w-5 h-5 rounded-full hover:scale-110 transition"
                style={{ backgroundColor: color }}
              />
            ))}
            <button
              onClick={() => {
                editor.chain().focus().unsetColor().run();
                setShowColorPicker(false);
              }}
              className="w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 hover:scale-110 transition flex items-center justify-center text-[8px]"
              title="Remove color"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default EditorToolbar;