'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import ProductList from '@/components/ProductList';

export default function AdminDashboard() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('admin') !== 'true') {
      router.push('/admin');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-black text-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-neon-green glow mb-8">Admin Dashboard</h1>
        <ProductForm />
        <ProductList />
      </div>
    </div>
  );
}