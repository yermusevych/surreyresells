export interface Product {
  id: string;
  name: string;
  price: number;
  condition: 'New' | 'Like New' | 'Good' | 'Fair' | 'Poor';
  description: string;
  images: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  author: 'user' | 'admin';
  createdAt: string;
  isFiltered?: boolean; // For language filtering
}

export interface Request {
  id: string;
  name: string;
  description: string;
  contactInfo: string;
  status: 'active' | 'fulfilled' | 'closed';
  createdAt: string;
  updatedAt?: string;
  comments?: Comment[];
}