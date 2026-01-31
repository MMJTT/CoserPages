export interface Series {
  id: number;
  title: string;
  description: string;
  cover_image: string | null;
  created_at: string;
  updated_at: string;
  photoCount?: number;
}

export interface Character {
  id: number;
  series_id: number;
  name: string;
  description: string;
  shoot_date: string | null;
  shoot_location: string | null;
  cover_image: string | null;
  design_config: string | null;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: number;
  character_id: number;
  file_path: string;
  thumbnail_path: string;
  exif_data: string | null;
  order_index: number;
  created_at: string;
}

export interface AlbumDesign {
  theme: 'light' | 'dark' | 'character-themed';
  backgroundColor: string;
  fontFamily: string;
  layout: 'grid' | 'masonry' | 'carousel';
  customCSS: string;
  animations: {
    imageHover: 'zoom' | 'glow' | 'slide';
    pageTransition: string;
  };
}

export const defaultDesign: AlbumDesign = {
  theme: 'dark',
  backgroundColor: '#1a1a1a',
  fontFamily: 'system-ui',
  layout: 'grid',
  customCSS: '',
  animations: {
    imageHover: 'zoom',
    pageTransition: 'fade'
  }
};
