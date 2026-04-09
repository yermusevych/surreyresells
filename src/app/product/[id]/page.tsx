'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Product } from '@/types';
import { MessageCircle } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetch(`/api/products/${id}`)
        .then(res => res.json())
        .then(data => {
          setProduct(data);
          setLoading(false);
        })
        .catch(err => {
          console.error('Failed to load product:', err);
          setProduct(null);
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-2xl">Loading product...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-2xl text-red-500">Product not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white py-16">
      <div className="max-w-5xl mx-auto px-4">
        {/* Back Button */}
        <a href="/shop" className="text-neon-green hover:text-neon-green/80 transition mb-8 inline-block">
          ← Back to Shop
        </a>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            {product.images && product.images.length > 0 ? (
              product.images.map((img, idx) => (
                <Image
                  key={idx}
                  src={img}
                  alt={product.name}
                  width={500}
                  height={500}
                  className="rounded-lg mb-4 w-full object-cover"
                />
              ))
            ) : (
              <div className="w-full h-96 bg-gray-800 rounded-lg flex items-center justify-center">
                <span className="text-gray-400">No image available</span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-between">
            <div>
              <h1 className="text-4xl font-bold text-neon-green glow mb-4">{product.name}</h1>

              <div className="bg-gray-900/50 border border-neon-green/20 rounded-lg p-4 mb-6">
                <p className="text-gray-300 mb-2">
                  <span className="text-neon-green font-semibold">Condition:</span> {product.condition}
                </p>
                <p className="text-3xl font-bold text-neon-green">${Number(product.price).toFixed(2)}</p>
              </div>

              <div className="mb-8">
                <h2 className="text-xl font-semibold text-neon-green mb-3">Description</h2>
                <p className="text-gray-300 leading-relaxed">{product.description}</p>
              </div>
            </div>

            {/* Contact Section */}
            <div className="border-t border-neon-green/20 pt-8">
              <h3 className="text-xl font-bold text-neon-green mb-4">Interested in this item?</h3>
              <div className="bg-gradient-to-r from-neon-green/10 to-neon-green/5 border border-neon-green/30 rounded-lg p-6 mb-6">
                <p className="text-white mb-4">Contact surreyresells83 on Snapchat for any questions or to buy</p>
                <a
                  href="https://www.snapchat.com/add/surreyresells83"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-neon-green text-black px-8 py-3 rounded-lg font-semibold hover:bg-opacity-80 transition w-full justify-center md:w-auto"
                >
                  <MessageCircle size={20} />
                  Chat on Snapchat
                </a>
              </div>

              <p className="text-gray-400 text-sm">
                💬 Message surreyresells83 directly for pricing, availability, and any other questions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
