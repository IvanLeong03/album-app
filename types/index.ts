export interface Album {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface Entry {
  id: string;
  albumId: string;
  imageUri: string;
  title: string;
  comments: string[];
  rating?: 'like' | 'love' | 'life-changing';
  createdAt: string;
}
