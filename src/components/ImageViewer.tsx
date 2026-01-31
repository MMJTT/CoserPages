import { useEffect, useState } from 'react';
import type { Photo } from '../types';

interface ImageViewerProps {
  photo: Photo;
  photos: Photo[];
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const ImageViewer: React.FC<ImageViewerProps> = ({ photo, photos, onClose, onNext, onPrev }) => {
  const [exifData, setExifData] = useState<any>(null);

  useEffect(() => {
    if (photo.exif_data) {
      try {
        setExifData(JSON.parse(photo.exif_data));
      } catch (e) {
        console.error('Failed to parse EXIF data:', e);
      }
    }
  }, [photo]);

  const currentIndex = photos.findIndex(p => p.id === photo.id);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNext, onPrev]);

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-purple-400 transition-colors z-10"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Navigation Buttons */}
      <button
        onClick={onPrev}
        disabled={currentIndex === 0}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-purple-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed z-10"
      >
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={onNext}
        disabled={currentIndex === photos.length - 1}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-purple-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed z-10"
      >
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 max-w-7xl w-full h-full items-center justify-center p-4">
        {/* Image */}
        <div className="flex-1 flex items-center justify-center">
          <img
            src={`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}${photo.file_path}`}
            alt={`Photo ${photo.id}`}
            className="max-w-full max-h-[60vh] lg:max-h-[80vh] object-contain rounded-lg"
          />
        </div>

        {/* Info Panel */}
        <div className="w-full lg:w-80 bg-gray-900/50 p-4 lg:p-6 rounded-xl border border-gray-700">
          <h3 className="text-lg lg:text-xl font-semibold mb-4">Photo Details</h3>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-gray-500">Photo ID:</span>
              <span className="ml-2">{photo.id}</span>
            </div>
            {exifData && (
              <>
                {exifData.camera && (
                  <div>
                    <span className="text-gray-500">Camera:</span>
                    <span className="ml-2">{exifData.camera}</span>
                  </div>
                )}
                {exifData.lens && (
                  <div>
                    <span className="text-gray-500">Lens:</span>
                    <span className="ml-2">{exifData.lens}</span>
                  </div>
                )}
                {exifData.aperture && (
                  <div>
                    <span className="text-gray-500">Aperture:</span>
                    <span className="ml-2">{exifData.aperture}</span>
                  </div>
                )}
                {exifData.shutter && (
                  <div>
                    <span className="text-gray-500">Shutter:</span>
                    <span className="ml-2">{exifData.shutter}</span>
                  </div>
                )}
                {exifData.iso && (
                  <div>
                    <span className="text-gray-500">ISO:</span>
                    <span className="ml-2">{exifData.iso}</span>
                  </div>
                )}
                {exifData.focalLength && (
                  <div>
                    <span className="text-gray-500">Focal Length:</span>
                    <span className="ml-2">{exifData.focalLength}</span>
                  </div>
                )}
              </>
            )}
            <div className="pt-3 border-t border-gray-700">
              <span className="text-gray-500">Created:</span>
              <span className="ml-2">{new Date(photo.created_at).toLocaleString()}</span>
            </div>
          </div>

          {/* Counter */}
          <div className="mt-4 lg:mt-6 text-center text-sm lg:text-base text-gray-500">
            {currentIndex + 1} / {photos.length}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;
