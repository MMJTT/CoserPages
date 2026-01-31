import { useEffect, useState } from 'react';
import type { Series } from '../../types';
import { seriesApi } from '../../services/api';

const SeriesManager = () => {
  const [series, setSeries] = useState<Series[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingSeries, setEditingSeries] = useState<Series | null>(null);
  const [formData, setFormData] = useState({ title: '', description: '', coverImage: null as File | null });

  useEffect(() => {
    loadSeries();
  }, []);

  const loadSeries = async () => {
    try {
      const response = await seriesApi.getAll();
      setSeries(response.data);
    } catch (error) {
      console.error('Failed to load series:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    if (formData.coverImage) {
      data.append('coverImage', formData.coverImage);
    }
    if (editingSeries) {
      data.append('existingCoverImage', editingSeries.cover_image || '');
      await seriesApi.update(editingSeries.id, data);
    } else {
      await seriesApi.create(data);
    }
    resetForm();
    loadSeries();
  };

  const handleEdit = (s: Series) => {
    setEditingSeries(s);
    setFormData({ title: s.title, description: s.description, coverImage: null });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this series? All characters and photos will be deleted as well.')) {
      try {
        await seriesApi.delete(id);
        loadSeries();
      } catch (error) {
        console.error('Failed to delete series:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', coverImage: null });
    setEditingSeries(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Manage Series</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
        >
          {showForm ? 'Cancel' : 'Add Series'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              rows={3}
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Cover Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFormData({ ...formData, coverImage: e.target.files?.[0] || null })}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              {editingSeries ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {series.map((s) => (
          <div key={s.id} className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 flex gap-4">
            {s.cover_image && (
              <img
                src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${s.cover_image}`}
                alt={s.title}
                className="w-20 h-20 object-cover rounded-lg"
              />
            )}
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{s.title}</h3>
              <p className="text-gray-400 text-sm">{s.description}</p>
              <p className="text-gray-500 text-sm mt-1">{s.photoCount} photos</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(s)}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(s.id)}
                className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SeriesManager;
