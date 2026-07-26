import React, { useEffect, useState } from 'react';
import { ShieldAlert, Users, BookOpen, MessageSquare, Plus, Edit, Trash2, Tag } from 'lucide-react';
import { adminApi, categoryApi } from '../api';
import { StatCard } from '../components/admin/StatCard';
import { Modal } from '../components/common/Modal';
import { Category, User } from '../types';
import { useToast } from '../context/ToastContext';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Category Modal State
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catDescription, setCatDescription] = useState('');
  const [catColor, setCatColor] = useState('#0284c7');

  const { showToast } = useToast();

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, catRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers(),
        categoryApi.getCategories(),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (usersRes.data.success) setUsers(usersRes.data.users);
      if (catRes.data.success) setCategories(catRes.data.categories);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleUserRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await adminApi.updateUserRole(userId, newRole);
      if (res.data.success) {
        showToast(`User role updated to ${newRole}`, 'success');
        fetchAdminData();
      }
    } catch (error: any) {
      showToast('Failed to update user role.', 'error');
    }
  };

  const handleOpenCatModal = (category?: Category) => {
    if (category) {
      setEditingCatId(category._id);
      setCatName(category.name);
      setCatDescription(category.description || '');
      setCatColor(category.color || '#0284c7');
    } else {
      setEditingCatId(null);
      setCatName('');
      setCatDescription('');
      setCatColor('#0284c7');
    }
    setIsCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    try {
      if (editingCatId) {
        await categoryApi.updateCategory(editingCatId, {
          name: catName,
          description: catDescription,
          color: catColor,
        });
        showToast('Category updated!', 'success');
      } else {
        await categoryApi.createCategory({
          name: catName,
          description: catDescription,
          color: catColor,
        });
        showToast('Category created!', 'success');
      }
      setIsCatModalOpen(false);
      fetchAdminData();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Category action failed.', 'error');
    }
  };

  const handleDeleteCategory = async (catId: string, name: string) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;

    try {
      const res = await categoryApi.deleteCategory(catId);
      if (res.data.success) {
        showToast('Category deleted.', 'success');
        fetchAdminData();
      }
    } catch (error: any) {
      showToast('Failed to delete category.', 'error');
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl flex items-center space-x-4 border-l-4 border-amber-500">
        <ShieldAlert className="w-10 h-10 text-amber-500 shrink-0" />
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Admin Control Center</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Monitor system analytics, moderate users, and manage post categories.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={stats.totalUsers || 0}
            icon={Users}
            gradient="bg-gradient-to-tr from-sky-500 to-indigo-600"
          />
          <StatCard
            title="Total Blogs"
            value={stats.totalBlogs || 0}
            subtitle={`${stats.publishedBlogs || 0} Pub / ${stats.draftBlogs || 0} Draft`}
            icon={BookOpen}
            gradient="bg-gradient-to-tr from-purple-500 to-pink-600"
          />
          <StatCard
            title="Total Comments"
            value={stats.totalComments || 0}
            icon={MessageSquare}
            gradient="bg-gradient-to-tr from-emerald-500 to-teal-600"
          />
          <StatCard
            title="Categories"
            value={categories.length}
            icon={Tag}
            gradient="bg-gradient-to-tr from-amber-500 to-orange-600"
          />
        </div>
      )}

      {/* Category Management Section */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Tag className="w-5 h-5 text-amber-500" />
            <span>Category Manager</span>
          </h2>
          <button
            onClick={() => handleOpenCatModal()}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center space-x-2 shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => (
            <div
              key={cat._id}
              className="glass-card p-4 rounded-2xl flex items-center justify-between space-x-3"
            >
              <div className="flex items-center space-x-3">
                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color || '#0284c7' }} />
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{cat.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-1">{cat.description || 'No description'}</p>
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => handleOpenCatModal(cat)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-sky-500"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteCategory(cat._id, cat.name)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User Moderation Table */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Users className="w-5 h-5 text-sky-500" />
          <span>Registered Users</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 flex items-center space-x-3">
                    <img
                      src={u.profileImage || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                      alt={u.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="font-bold text-slate-900 dark:text-white">{u.name}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400">{u.email}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        u.role === 'admin'
                          ? 'bg-amber-500/20 text-amber-500'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleToggleUserRole(u._id, u.role)}
                      className="px-3 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Set as {u.role === 'admin' ? 'User' : 'Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Category Modal */}
      <Modal
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        title={editingCatId ? 'Edit Category' : 'Create Category'}
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-500 uppercase">Category Name *</label>
            <input
              type="text"
              required
              value={catName}
              onChange={e => setCatName(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-500 uppercase">Description</label>
            <textarea
              value={catDescription}
              onChange={e => setCatDescription(e.target.value)}
              rows={2}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-500 uppercase">Color</label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={catColor}
                onChange={e => setCatColor(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer bg-transparent"
              />
              <span className="text-sm font-mono text-slate-400">{catColor}</span>
            </div>
          </div>

          <div className="pt-3 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsCatModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-md"
            >
              Save Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
