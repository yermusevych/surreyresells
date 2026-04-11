'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Product } from '@/types';
import { useAnalytics } from '@/hooks/useAnalytics';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { trackEvent } = useAnalytics();

  const handleViewDetails = () => {
    trackEvent({
      type: 'product_view',
      productId: product.id,
      metadata: {
        productName: product.name,
        price: product.price,
        condition: product.condition
      }
    });
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05, boxShadow: '0 0 20px #00ff88' }}
      className="bg-gray-900/50 backdrop-blur-sm border border-neon-green/20 rounded-lg overflow-hidden"
    >
      <div className="relative h-48">
        <img
          src={product.images[0] || 'https://via.placeholder.com/500'}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-neon-green">{product.name}</h3>
        <p className="text-gray-400">{product.condition}</p>
        <p className="text-white font-bold">${product.price}</p>
        <Link
          href={`/product/${product.id}`}
          onClick={handleViewDetails}
          className="mt-2 inline-block bg-neon-green text-black px-4 py-2 rounded hover:bg-opacity-80 transition"
        >
          View Details
        </Link>
      </div>
    </motion.div>
  );
}