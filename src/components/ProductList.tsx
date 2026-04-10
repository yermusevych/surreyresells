'use client';

import { useEffect, useState } from 'react';
import { Product } from '@/types';
import EditProductForm from '@/components/EditProductForm';
import { useToast } from './useToast';

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { showToast, ToastPortal } = useToast();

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

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to delete product');
      }
      setProducts(products.filter(p => p.id !== id));
      if (editingProduct?.id === id) {
        setEditingProduct(null);
      }
    } catch (error) {
      showToast(`Error deleting product: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const handleUpdated = (updatedProduct: Product) => {
    setProducts(products.map(p => (p.id === updatedProduct.id ? updatedProduct : p)));
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-neon-green mb-4">Products</h2>
      {editingProduct && (
        <EditProductForm
          product={editingProduct}
          onUpdated={updated => {
            handleUpdated(updated);
            setEditingProduct(null);
          }}
          onCancel={() => setEditingProduct(null)}
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.length > 0 ? (
          products.map(product => (
            <div key={product.id} className="bg-gray-900/50 p-4 rounded border border-neon-green/20">
              <h3 className="text-neon-green">{product.name}</h3>
              <p>${product.price}</p>
              <p>{product.condition}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <button onClick={() => setEditingProduct(product)} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-500 transition">Edit</button>
                <button onClick={() => handleDelete(product.id)} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-400 transition">Delete</button>
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-full text-center text-gray-400">No products yet.</p>
        )}
      </div>
      <ToastPortal />
    </div>
  );
}