import { useState } from 'react';
import SeriesManager from '../components/admin/SeriesManager';
import CharacterManager from '../components/admin/CharacterManager';
import PhotoManager from '../components/admin/PhotoManager';

const Admin = () => {
  const [activeTab, setActiveTab] = useState<'series' | 'characters' | 'photos'>('series');

  return (
    <div className="pt-24 pb-12">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
          Admin Dashboard
        </h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-gray-800/50 p-2 rounded-lg">
          <button
            onClick={() => setActiveTab('series')}
            className={`px-6 py-3 rounded-md transition-colors ${activeTab === 'series' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Series
          </button>
          <button
            onClick={() => setActiveTab('characters')}
            className={`px-6 py-3 rounded-md transition-colors ${activeTab === 'characters' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Characters
          </button>
          <button
            onClick={() => setActiveTab('photos')}
            className={`px-6 py-3 rounded-md transition-colors ${activeTab === 'photos' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Photos
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'series' && <SeriesManager />}
        {activeTab === 'characters' && <CharacterManager />}
        {activeTab === 'photos' && <PhotoManager />}
      </div>
    </div>
  );
};

export default Admin;
