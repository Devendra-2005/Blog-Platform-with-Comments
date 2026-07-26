import React, { useState, useEffect } from 'react';
import { User as UserIcon, Bookmark, Lock, Save, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi, blogApi } from '../api';
import { useToast } from '../context/ToastContext';
import { Blog } from '../types';
import { BlogCard } from '../components/blog/BlogCard';

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loadingPass, setLoadingPass] = useState(false);

  const [bookmarkedBlogs, setBookmarkedBlogs] = useState<Blog[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'bookmarks'>('profile');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setBio(user.bio || '');
      setProfileImage(user.profileImage || '');
    }
  }, [user]);

  useEffect(() => {
    const fetchBookmarks = async () => {
      if (user?.bookmarks && user.bookmarks.length > 0) {
        try {
          const res = await blogApi.getBlogs();
          if (res.data.success) {
            const saved = res.data.blogs.filter((b: Blog) => user.bookmarks?.includes(b._id));
            setBookmarkedBlogs(saved);
          }
        } catch (error) {
          console.error('Failed to load bookmarked blogs:', error);
        }
      }
    };

    fetchBookmarks();
  }, [user?.bookmarks]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authApi.updateProfile({ name, bio, profileImage });
      if (res.data.success) {
        updateUser(res.data.user);
        showToast('Profile updated successfully!', 'success');
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to update profile.', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showToast('Please enter both current and new password.', 'error');
      return;
    }

    try {
      setLoadingPass(true);
      const res = await authApi.changePassword({ currentPassword, newPassword });
      if (res.data.success) {
        showToast('Password changed successfully!', 'success');
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to change password.', 'error');
    } finally {
      setLoadingPass(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* User Header Profile Banner */}
      <div className="glass-panel p-8 rounded-3xl flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
        <img
          src={profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
          alt={name}
          className="w-24 h-24 rounded-full object-cover border-4 border-sky-500/40 shadow-xl"
        />
        <div className="space-y-1 text-center sm:text-left flex-1">
          <div className="flex items-center justify-center sm:justify-start space-x-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{name}</h1>
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-sky-500/20 text-sky-500 uppercase">
              {user?.role}
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{user?.email}</p>
          <p className="text-slate-600 dark:text-slate-300 text-sm max-w-lg pt-1">{bio}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center space-x-2 ${
            activeTab === 'profile'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>Edit Profile</span>
        </button>
        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center space-x-2 ${
            activeTab === 'bookmarks'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Bookmarks ({bookmarkedBlogs.length})</span>
        </button>
      </div>

      {activeTab === 'profile' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Profile Form */}
          <form onSubmit={handleUpdateProfile} className="glass-panel p-6 rounded-3xl space-y-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-sky-500" />
              <span>General Information</span>
            </h3>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Bio</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={3}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Profile Image URL</label>
              <input
                type="text"
                value={profileImage}
                onChange={e => setProfileImage(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-md flex items-center justify-center space-x-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile Changes</span>
            </button>
          </form>

          {/* Change Password Form */}
          <form onSubmit={handleChangePassword} className="glass-panel p-6 rounded-3xl space-y-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Lock className="w-5 h-5 text-amber-500" />
              <span>Security & Password</span>
            </h3>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={loadingPass}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm shadow-md transition-all"
            >
              Update Password
            </button>
          </form>
        </div>
      ) : (
        <div>
          {bookmarkedBlogs.length === 0 ? (
            <p className="text-slate-400 italic text-center py-12">No bookmarked articles saved yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookmarkedBlogs.map(blog => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
