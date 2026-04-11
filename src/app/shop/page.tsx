'use client';

import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import { Product } from '@/types';
import { useAnalytics } from '@/hooks/useAnalytics';

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const { trackEvent } = useAnalytics();

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        // Ensure data is an array
        const products = Array.isArray(data) ? data : [];
        setProducts(products);
      })
      .catch(err => {
        console.error('Failed to load products:', err);
        setProducts([]);
      });
  }, []);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (value.trim()) {
      trackEvent({
        type: 'search',
        searchTerm: value.trim(),
        metadata: {
          filter: filter || 'none',
          resultsCount: products.filter(p =>
            p.name.toLowerCase().includes(value.toLowerCase()) &&
            (filter === '' || p.condition === filter)
          ).length
        }
      });
    }
  };

  const handleFilterChange = (value: string) => {
    setFilter(value);
    trackEvent({
      type: 'search',
      action: 'filter_applied',
      metadata: {
        filter: value || 'all',
        searchTerm: search || 'none'
      }
    });
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (filter === '' || p.condition === filter)
  );

  return (
    <div className="min-h-screen bg-black text-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-center text-neon-green glow mb-8">Shop</h1>
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => handleSearchChange(e.target.value)}
            className="flex-1 p-3 bg-gray-800 border border-neon-green/20 rounded-lg text-white"
          />
          <select
            value={filter}
            onChange={e => handleFilterChange(e.target.value)}
            className="p-3 bg-gray-800 border border-neon-green/20 rounded-lg text-white"
          >
            <option value="">All Conditions</option>
            <option value="New">New</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {filtered.length > 0 ? (
            filtered.map(product => <ProductCard key={product.id} product={product} />)
          ) : (
            <p className="col-span-full text-center text-gray-400">No products found.</p>
          )}
        </div>
      </div>
    </div>
  );
}