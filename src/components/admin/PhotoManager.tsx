import { useEffect, useState } from 'react';
import type { Character, Photo } from '../../types';
import { charactersApi, photosApi } from '../../services/api';

const PhotoManager = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<number | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [photosRes, charsRes] = await Promise.all([
        photosApi.getAll?.().catch(() => ({ data: [] })) || Promise.resolve({ data: [] }),
        charactersApi.getAll?.().catch(() => ({ data: [] })) || Promise.resolve({ data: [] })
      ]);
      setPhotos(photosRes.data);
      setCharacters(charsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleCharacterSelect = async (characterId: number) => {
    setSelectedCharacter(characterId);
    try {
      const response = await photosApi.getByCharacter(characterId);
      setPhotos(response.data);
    } catch (error) {
      console.error('Failed to load photos:', error);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !selectedCharacter) return;

    setUploading(true);
    try {
      const data = new FormData();
      data.append('characterId', selectedCharacter.toString());
      data.append('photos', files[0]);
      await photosApi.create(data);
      await handleCharacterSelect(selectedCharacter);
    } catch (error) {
      console.error('Failed to upload photo:', error);
      alert('Failed to upload photo');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !selectedCharacter || files.length === 0) return;

    setUploading(true);
    try {
      const data = new FormData();
      data.append('characterId', selectedCharacter.toString());
      Array.from(files).forEach(file => {
        data.append('photos', file);
      });
      await photosApi.batchUpload(data);
      await handleCharacterSelect(selectedCharacter);
    } catch (error) {
      console.error('Failed to batch upload:', error);
      alert('Failed to upload photos');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this photo?')) {
      try {
        await photosApi.delete(id);
        if (selectedCharacter) {
          await handleCharacterSelect(selectedCharacter);
        }
      } catch (error) {
        console.error('Failed to delete photo:', error);
      }
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-4">Manage Photos</h2>
        
        {/* Character Selector */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Select Character</label>
          <select
            value={selectedCharacter || ''}
            onChange={(e) => setSelectedCharacter(Number(e.target.value))}
            className="w-full md:w-80 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500"
          >
            <option value="">Select a character to manage photos</option>
            {characters.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedCharacter && (
        <div className="mb-6">
          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              {showUpload ? 'Close Upload' : 'Upload Photos'}
            </button>
          </div>

          {showUpload && (
            <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Single Upload</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Batch Upload (Multiple Photos)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleBatchUpload}
                  disabled={uploading}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg"
                />
              </div>
              {uploading && (
                <div className="mt-4 text-purple-400">Uploading...</div>
              )}
            </div>
          )}

          {/* Photos Grid */}
          {photos.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No photos in this character album
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo) => (
                <div key={photo.id} className="relative group">
                  <img
                    src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${photo.file_path}`}
                    alt={`Photo ${photo.id}`}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleDelete(photo.id)}
                      className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!selectedCharacter && (
        <div className="text-center py-12 text-gray-500">
          Select a character to manage their photos
        </div>
      )}
    </div>
  );
};

export default PhotoManager;
