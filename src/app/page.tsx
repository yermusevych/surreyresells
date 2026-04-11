'use client';

import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import { Product } from '@/types';
import { MessageCircle } from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { trackEvent } = useAnalytics();

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        // Ensure data is an array
        const products = Array.isArray(data) ? data : [];
        setProducts(products);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load products:', err);
        setProducts([]);
        setLoading(false);
      });
  }, []);

  const handleContactClick = () => {
    trackEvent({
      type: 'contact_click',
      action: 'snapchat_contact',
      metadata: { platform: 'snapchat', username: 'surreyresells83' }
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <section className="hero bg-gradient-to-b from-black to-gray-900 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold text-neon-green glow mb-4">Welcome to Surrey Resells</h1>
          <p className="text-xl mb-8">For any question or to buy contact surreyresells83 on Snapchat</p>
          <div className="flex flex-col items-center gap-4">
            <a
              href="https://www.snapchat.com/add/surreyresells83"
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleContactClick}
              className="flex items-center gap-2 bg-neon-green text-black px-8 py-3 rounded-lg font-semibold hover:bg-opacity-80 transition"
            >
              <MessageCircle size={20} />
              Add surreyresells83
            </a>
            <a href="/shop" className="bg-gray-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-600 transition">Shop Now</a>
          </div>
        </div>
      </section>
      <section className="featured py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-neon-green">Featured Products</h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-900/50 border border-neon-green/20 rounded-lg p-4 animate-pulse">
                  <div className="h-48 bg-gray-700 rounded mb-4"></div>
                  <div className="h-4 bg-gray-700 rounded mb-2"></div>
                  <div className="h-4 bg-gray-700 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.slice(0, 6).map(product => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
