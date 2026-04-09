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