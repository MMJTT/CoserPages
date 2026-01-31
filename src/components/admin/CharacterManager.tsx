import { useEffect, useState } from 'react';
import type { Character, Series, AlbumDesign } from '../../types';
import { defaultDesign } from '../../types';
import { charactersApi, seriesApi } from '../../services/api';

const CharacterManager = () => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [series, setSeries] = useState<Series[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);
  const [formData, setFormData] = useState({
    seriesId: '',
    name: '',
    description: '',
    shootDate: '',
    shootLocation: '',
    coverImage: null as File | null,
    design: JSON.stringify(defaultDesign)
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [charsRes, seriesRes] = await Promise.all([
        charactersApi.getAll().catch(() => ({ data: [] })),
        seriesApi.getAll()
      ]);
      setCharacters(charsRes.data);
      setSeries(seriesRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append('seriesId', formData.seriesId);
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('shootDate', formData.shootDate);
    data.append('shootLocation', formData.shootLocation);
    data.append('designConfig', formData.design);
    if (formData.coverImage) {
      data.append('coverImage', formData.coverImage);
    }
    if (editingCharacter) {
      data.append('existingCoverImage', editingCharacter.cover_image || '');
      await charactersApi.update(editingCharacter.id, data);
    } else {
      await charactersApi.create(data);
    }
    resetForm();
    loadData();
  };

  const handleEdit = (c: Character) => {
    setEditingCharacter(c);
    setFormData({
      seriesId: c.series_id.toString(),
      name: c.name,
      description: c.description || '',
      shootDate: c.shoot_date || '',
      shootLocation: c.shoot_location || '',
      coverImage: null,
      design: c.design_config || JSON.stringify(defaultDesign)
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this character? All photos will be deleted as well.')) {
      try {
        await charactersApi.delete(id);
        loadData();
      } catch (error) {
        console.error('Failed to delete character:', error);
      }
    }
  };

  const updateDesign = (key: keyof AlbumDesign, value: any) => {
    const design = JSON.parse(formData.design);
    design[key] = value;
    setFormData({ ...formData, design: JSON.stringify(design) });
  };

  const resetForm = () => {
    setFormData({
      seriesId: '',
      name: '',
      description: '',
      shootDate: '',
      shootLocation: '',
      coverImage: null,
      design: JSON.stringify(defaultDesign)
    });
    setEditingCharacter(null);
    setShowForm(false);
  };

  const design = formData.design ? JSON.parse(formData.design) : defaultDesign;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Manage Characters</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
        >
          {showForm ? 'Cancel' : 'Add Character'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Series</label>
              <select
                value={formData.seriesId}
                onChange={(e) => setFormData({ ...formData, seriesId: e.target.value })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              >
                <option value="">Select a series</option>
                {series.map(s => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Character Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                rows={2}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Shoot Date</label>
              <input
                type="date"
                value={formData.shootDate}
                onChange={(e) => setFormData({ ...formData, shootDate: e.target.value })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <input
                type="text"
                value={formData.shootLocation}
                onChange={(e) => setFormData({ ...formData, shootLocation: e.target.value })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Cover Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFormData({ ...formData, coverImage: e.target.files?.[0] || null })}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
              />
            </div>
          </div>

          {/* Album Design Settings */}
          <div className="mt-4 p-4 bg-gray-700/50 rounded-lg">
            <h4 className="font-semibold mb-3">Album Design</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2">Theme</label>
                <select
                  value={design.theme}
                  onChange={(e) => updateDesign('theme', e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded"
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="character-themed">Character Themed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-2">Layout</label>
                <select
                  value={design.layout}
                  onChange={(e) => updateDesign('layout', e.target.value)}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded"
                >
                  <option value="grid">Grid</option>
                  <option value="masonry">Masonry</option>
                  <option value="carousel">Carousel</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-2">Background Color</label>
                <input
                  type="color"
                  value={design.backgroundColor}
                  onChange={(e) => updateDesign('backgroundColor', e.target.value)}
                  className="w-full h-10 rounded cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-sm mb-2">Image Hover Effect</label>
                <select
                  value={design.animations.imageHover}
                  onChange={(e) => updateDesign('animations', { ...design.animations, imageHover: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded"
                >
                  <option value="zoom">Zoom</option>
                  <option value="glow">Glow</option>
                  <option value="slide">Slide</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              {editingCharacter ? 'Update' : 'Create'}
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
        {characters.map((c) => (
          <div key={c.id} className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 flex gap-4">
            {c.cover_image && (
              <img
                src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${c.cover_image}`}
                alt={c.name}
                className="w-20 h-20 object-cover rounded-lg"
              />
            )}
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{c.name}</h3>
              <p className="text-gray-400 text-sm">{c.description}</p>
              <p className="text-gray-500 text-sm">
                {c.shoot_date && `${c.shoot_date} · `}
                {c.shoot_location && c.shoot_location}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(c)}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(c.id)}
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

export default CharacterManager;
