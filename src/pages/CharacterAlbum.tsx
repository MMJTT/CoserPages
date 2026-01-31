import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Character, Photo, AlbumDesign } from '../types';
import { defaultDesign } from '../types';
import { charactersApi, photosApi } from '../services/api';
import ImageViewer from '../components/ImageViewer';

const CharacterAlbum = () => {
  const { id } = useParams<{ id: string }>();
  const [character, setCharacter] = useState<Character | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [layout, setLayout] = useState<'grid' | 'masonry' | 'carousel'>('grid');
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [charRes, photosRes] = await Promise.all([
        charactersApi.getById(Number(id)),
        photosApi.getByCharacter(Number(id))
      ]);
      setCharacter(charRes.data);
      setPhotos(photosRes.data);

      // Apply custom design if available
      if (charRes.data.design_config) {
        try {
          const design: AlbumDesign = JSON.parse(charRes.data.design_config);
          setLayout(design.layout);
        } catch (e) {
          console.error('Failed to parse design config:', e);
        }
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLayoutClass = () => {
    switch (layout) {
      case 'masonry':
        return 'masonry';
      case 'carousel':
        return 'carousel';
      default:
        return 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4';
    }
  };

  const getImageHoverClass = () => {
    try {
      const design: AlbumDesign = character?.design_config ? JSON.parse(character.design_config) : defaultDesign;
      switch (design.animations.imageHover) {
        case 'glow':
          return 'image-glow';
        case 'slide':
          return 'image-slide';
        default:
          return 'image-zoom';
      }
    } catch {
      return 'image-zoom';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-purple-400">Loading...</div>
      </div>
    );
  }

  if (!character) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-500">Character not found</div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link to={`/series/${character.series_id}`} className="text-purple-400 hover:text-purple-300 mb-4 inline-block">
            ← Back to Series
          </Link>
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
            {character.cover_image && (
              <div className="w-48 h-48 flex-shrink-0 rounded-xl overflow-hidden border border-gray-700 mx-auto md:mx-0">
                <img
                  src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${character.cover_image}`}
                  alt={character.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="text-center md:text-left">
              <h1 className="text-2xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
                {character.name}
              </h1>
              {character.description && (
                <p className="text-gray-400 text-base md:text-lg mb-3">{character.description}</p>
              )}
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-500">
                {character.shoot_date && (
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {character.shoot_date}
                  </span>
                )}
                {character.shoot_location && (
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {character.shoot_location}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Layout Controls */}
        <div className="mb-6 flex gap-2 bg-gray-800/50 p-2 rounded-lg inline-flex">
          <button
            onClick={() => setLayout('grid')}
            className={`px-4 py-2 rounded-md transition-colors ${layout === 'grid' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Grid
          </button>
          <button
            onClick={() => setLayout('masonry')}
            className={`px-4 py-2 rounded-md transition-colors ${layout === 'masonry' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Masonry
          </button>
          <button
            onClick={() => setLayout('carousel')}
            className={`px-4 py-2 rounded-md transition-colors ${layout === 'carousel' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Carousel
          </button>
        </div>

        {/* Photo Gallery */}
        {photos.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-gray-500 mb-4">No photos in this album yet</p>
          </div>
        ) : (
          <div className={getLayoutClass()}>
            {photos.map((photo) => (
              <div
                key={photo.id}
                className={layout === 'masonry' ? 'masonry-item' : layout === 'carousel' ? 'carousel-item w-64' : ''}
              >
                <div
                  onClick={() => setSelectedPhoto(photo)}
                  className={`cursor-pointer overflow-hidden rounded-lg border border-gray-700 hover:border-purple-500/50 ${getImageHoverClass()}`}
                >
                  <img
                    src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${photo.file_path}`}
                    alt={`Photo ${photo.id}`}
                    className="w-full h-auto"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image Viewer Modal */}
      {selectedPhoto && (
        <ImageViewer
          photo={selectedPhoto}
          photos={photos}
          onClose={() => setSelectedPhoto(null)}
          onNext={() => {
            const index = photos.findIndex(p => p.id === selectedPhoto.id);
            if (index < photos.length - 1) setSelectedPhoto(photos[index + 1]);
          }}
          onPrev={() => {
            const index = photos.findIndex(p => p.id === selectedPhoto.id);
            if (index > 0) setSelectedPhoto(photos[index - 1]);
          }}
        />
      )}
    </div>
  );
};

export default CharacterAlbum;
