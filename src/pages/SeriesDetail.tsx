import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Series, Character } from '../types';
import { seriesApi, charactersApi } from '../services/api';

const SeriesDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [series, setSeries] = useState<Series | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [seriesRes, charsRes] = await Promise.all([
        seriesApi.getById(Number(id)),
        charactersApi.getBySeries(Number(id))
      ]);
      setSeries(seriesRes.data);
      setCharacters(charsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-purple-400">Loading...</div>
      </div>
    );
  }

  if (!series) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-500">Series not found</div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link to="/" className="text-purple-400 hover:text-purple-300 mb-4 inline-block">
            ← Back to Home
          </Link>
          <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
            {series.cover_image && (
              <div className="w-full md:w-48 h-48 flex-shrink-0 rounded-xl overflow-hidden border border-gray-700 mx-auto md:mx-0">
                <img
                  src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${series.cover_image}`}
                  alt={series.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="text-center md:text-left">
              <h1 className="text-2xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
                {series.title}
              </h1>
              <p className="text-gray-400 text-base md:text-lg">{series.description}</p>
            </div>
          </div>
        </div>

        {/* Characters Grid */}
        {characters.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-gray-500 mb-4">No characters in this series yet</p>
            <Link to="/admin" className="text-purple-400 hover:text-purple-300 underline">
              Go to Admin to add characters
            </Link>
          </div>
        ) : (
          <div>
            <h2 className="text-xl md:text-2xl font-semibold mb-6">Characters ({characters.length})</h2>
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {characters.map((char) => (
                <Link
                  key={char.id}
                  to={`/character/${char.id}`}
                  className="group block bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700 hover:border-purple-500/50 transition-all hover:shadow-lg hover:shadow-purple-500/20"
                >
                  <div className="aspect-[3/4] bg-gray-700 overflow-hidden">
                    {char.cover_image ? (
                      <img
                        src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${char.cover_image}`}
                        alt={char.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-semibold mb-1 group-hover:text-purple-400 transition-colors">
                      {char.name}
                    </h3>
                    {char.description && (
                      <p className="text-gray-400 text-sm line-clamp-2">{char.description}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeriesDetail;
