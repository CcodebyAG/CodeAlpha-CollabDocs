import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import useAuthStore from '../../store/useAuthStore';
import useThemeStore from '../../store/useThemeStore';

function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [scrolled, setScrolled] = useState(false);

  // Navbar shadow on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">

      {/* ─── NAVBAR ─── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all ${
        scrolled
          ? 'bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CD</span>
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              CollabDocs
            </span>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition">
              How it works
            </a>
            <a href="#tech" className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition">
              Tech Stack
            </a>
          </div>

          {/* Right buttons */}
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>

            {isAuthenticated ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition px-3 py-2"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                >
                  Get Started Free
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ─── HERO SECTION ─── */}
      <section className="pt-32 pb-20 px-4 md:px-6">
        <div className="max-w-5xl mx-auto text-center">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            Real-time collaboration — powered by CRDT
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
            Write together,
            <span className="text-blue-600"> in real time</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            A collaborative document editor where your team can write, edit and review
            documents simultaneously — with AI assistance, version history and instant sync.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button
              onClick={() => navigate('/signup')}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition hover:scale-105 shadow-lg shadow-blue-500/25"
            >
              Start writing for free →
            </button>
            <button
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white px-8 py-4 rounded-xl font-semibold text-lg transition border border-gray-200 dark:border-gray-700"
            >
              Login to account
            </button>
          </div>

          <h1 className="text-center text-2xl mb-5 font-bold">Editor Preview</h1>

          {/* Editor Preview */}
          <div className="relative mx-auto max-w-4xl">
            <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-10 rounded-3xl" />
            <div className="relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden">

              {/* Fake browser bar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <div className="flex-1 mx-4 bg-white dark:bg-gray-700 rounded-md px-3 py-1 text-xs text-gray-400">
                  collabdocs.app/editor/doc-123
                </div>
              </div>

              {/* Fake editor toolbar */}
              <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                {['B', 'I', 'U', 'H1', 'H2', '≡', '•', '🔗'].map((item) => (
                  <button
                    key={item}
                    className="px-2 py-1 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded font-mono"
                  >
                    {item}
                  </button>
                ))}
                <div className="flex-1" />
                {/* Fake collaborator avatars */}
                <div className="flex -space-x-2">
                  {[
                    { name: 'Abhishek', color: '#3B82F6' },
                    { name: 'Sara', color: '#10B981' },
                    { name: 'John', color: '#8B5CF6' },
                  ].map((user) => (
                    <div
                      key={user.name}
                      className="w-7 h-7 rounded-full border-2 border-white dark:border-gray-900 flex items-center justify-center text-white text-xs font-semibold"
                      style={{ backgroundColor: user.color }}
                      title={user.name}
                    >
                      {user.name.charAt(0)}
                    </div>
                  ))}
                </div>
                <span className="text-xs text-green-500 ml-2 font-medium">● 3 online</span>
              </div>

              {/* Fake editor content */}
              <div className="p-8 text-left">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  Q4 Product Roadmap 2025
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                  This document outlines our product strategy for the fourth quarter...
                </p>

                {/* Fake cursor 1 */}
                <div className="relative inline">
                  <span className="text-gray-600 dark:text-gray-400">
                    Our main focus will be on improving
                  </span>
                  <span className="inline-block w-0.5 h-5 bg-blue-500 animate-pulse mx-0.5 align-middle" />

                </div>

                <p className="text-gray-400 dark:text-gray-600 mt-4 italic text-sm">
                  Sara is typing...
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FEATURES SECTION ─── */}
      <section id="features" className="py-20 px-4 md:px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Everything your team needs
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-xl mx-auto">
              Built for modern teams who want to collaborate without friction
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all hover:-translate-y-1"
              >
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-20 px-4 md:px-6">
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              How it works
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Get started in minutes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                  {index + 1}
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TECH STACK ─── */}
      <section id="tech" className="py-20 px-4 md:px-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Built with modern tech
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-12">
            Production-grade stack for reliability and performance
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            {techStack.map((tech, index) => (
              <span
                key={index}
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-blue-400 transition"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA SECTION ─── */}
      <section className="py-20 px-4 md:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-blue-600 rounded-3xl p-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to collaborate?
            </h2>
            <p className="text-blue-100 text-lg mb-8">
              Join thousands of teams already using CollabDocs
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition hover:scale-105"
            >
              Start writing for free →
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-8 px-4 md:px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">CD</span>
            </div>
            <span className="font-semibold text-gray-900 dark:text-white">CollabDocs</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Built with ❤️ using MERN Stack + Socket.IO + Y.js
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            © 2025 CollabDocs. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}

// Features data
const features = [
  {
    icon: '⚡',
    title: 'Real-time Collaboration',
    description: 'Multiple users can edit the same document simultaneously with instant sync and no conflicts using CRDT technology.',
  },
  {
    icon: '🤖',
    title: 'AI Writing Assistant',
    description: 'Get intelligent suggestions, improve your writing, summarize content and continue where you left off with AI.',
  },
  {
    icon: '🕐',
    title: 'Version History',
    description: 'Every change is tracked. Roll back to any previous version of your document with a single click.',
  },
  {
    icon: '🔒',
    title: 'Access Control',
    description: 'Control who can view, comment or edit your documents. Share with specific people or via public link.',
  },
  {
    icon: '📝',
    title: 'Markdown Support',
    description: 'Write in Markdown or use the rich text toolbar. Your choice — both render beautifully.',
  },
  {
    icon: '📄',
    title: 'Export to PDF',
    description: 'Export any document as a professionally formatted PDF with one click.',
  },
];

// Steps data
const steps = [
  {
    title: 'Create account',
    description: 'Sign up for free in 30 seconds. No credit card required.',
  },
  {
    title: 'Create document',
    description: 'Start a new document or import existing content.',
  },
  {
    title: 'Invite teammates',
    description: 'Share a link or invite by email with specific permissions.',
  },
  {
    title: 'Collaborate live',
    description: 'See each other\'s cursors and edits in real time.',
  },
];

// Tech stack data
const techStack = [
  'React 18', 'Vite', 'TipTap Editor', 'Y.js (CRDT)',
  'Node.js', 'Express.js', 'MongoDB', 'Socket.IO',
  'JWT Auth', 'Tailwind CSS', 'Zustand', 'Gemini AI',
  'Vercel', 'Render', 'MongoDB Atlas',
];

export default LandingPage;