import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Send, Github, Twitter, Linkedin, Heart } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      showToast('Thank you for subscribing to Blogify Newsletter!', 'success');
      setEmail('');
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-500 p-0.5 shadow-md shadow-sky-500/20">
                <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-sky-400" />
                </div>
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                Blogify
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              A modern publishing platform for writers, developers, and creators. Share ideas, build communities, and inspire readers around the world.
            </p>

            {/* Newsletter */}
            <form onSubmit={handleSubscribe} className="pt-2 max-w-md">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Subscribe to our newsletter
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 flex-1"
                />
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center space-x-2 transition-colors shadow-md shadow-sky-600/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-sky-400 transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/blogs" className="hover:text-sky-400 transition-colors">Explore Articles</Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-sky-400 transition-colors">Categories</Link>
              </li>
              <li>
                <Link to="/create-blog" className="hover:text-sky-400 transition-colors">Write Post</Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Topics</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/blogs?category=technology" className="hover:text-sky-400 transition-colors">Technology</Link>
              </li>
              <li>
                <Link to="/blogs?category=programming" className="hover:text-sky-400 transition-colors">Programming</Link>
              </li>
              <li>
                <Link to="/blogs?category=artificial-intelligence" className="hover:text-sky-400 transition-colors">Artificial Intelligence</Link>
              </li>
              <li>
                <Link to="/blogs?category=business" className="hover:text-sky-400 transition-colors">Business</Link>
              </li>
              <li>
                <Link to="/blogs?category=lifestyle" className="hover:text-sky-400 transition-colors">Lifestyle</Link>
              </li>
            </ul>
          </div>

          {/* Connect & Socials */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Community</h4>
            <div className="flex space-x-3 mb-4">
              <a href="#" className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-sky-600 transition-all">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-sky-500 transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-indigo-600 transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
            <p className="text-xs text-slate-500">
              Engineered with React 18, TypeScript, Tailwind CSS, Node.js & MongoDB.
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Blogify Inc. All rights reserved.</p>
          <div className="flex items-center space-x-1 mt-4 sm:mt-0">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 mx-0.5 inline" />
            <span>for writers & developers everywhere.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
