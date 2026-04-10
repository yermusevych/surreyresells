'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from './useToast';

const schema = z.object({
  name: z.string().min(1),
  price: z.number().min(0),
  condition: z.enum(['New', 'Like New', 'Good', 'Fair', 'Poor']),
  description: z.string().min(1),
  imageUrl: z.string().optional().refine(
    value => !value || z.string().url().safeParse(value).success,
    { message: 'Image URL must be valid' }
  ),
});

type FormData = z.infer<typeof schema>;

export default function ProductForm() {
  const [submitting, setSubmitting] = useState(false);
  const { showToast, ToastPortal } = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          price: data.price,
          condition: data.condition,
          description: data.description,
          images: data.imageUrl ? [data.imageUrl] : [],
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to add product');
      }

      reset();
      showToast('Product added!', 'success');
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      showToast(`Error adding product: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
    setSubmitting(false);
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-gray-900/50 backdrop-blur-sm border border-neon-green/20 p-6 rounded-lg mb-8">
      <h2 className="text-xl font-bold text-neon-green mb-4">Add Product</h2>
      <input {...register('name')} placeholder="Name" className="w-full mb-4 p-3 bg-gray-800 border border-neon-green/20 rounded text-white" />
      {errors.name && <p className="text-red-500">{errors.name.message}</p>}
      <input {...register('price', { valueAsNumber: true })} type="number" placeholder="Price" className="w-full mb-4 p-3 bg-gray-800 border border-neon-green/20 rounded text-white" />
      <select {...register('condition')} className="w-full mb-4 p-3 bg-gray-800 border border-neon-green/20 rounded text-white">
        <option value="New">New</option>
        <option value="Like New">Like New</option>
        <option value="Good">Good</option>
        <option value="Fair">Fair</option>
        <option value="Poor">Poor</option>
      </select>
      <textarea {...register('description')} placeholder="Description" className="w-full mb-4 p-3 bg-gray-800 border border-neon-green/20 rounded text-white" />
      {errors.description && <p className="text-red-500">{errors.description.message}</p>}
      <input {...register('imageUrl')} placeholder="Image URL (optional)" className="w-full mb-4 p-3 bg-gray-800 border border-neon-green/20 rounded text-white" />
      {errors.imageUrl && <p className="text-red-500">{errors.imageUrl.message}</p>}
      <button type="submit" disabled={submitting} className="bg-neon-green text-black px-6 py-2 rounded font-semibold hover:bg-opacity-80 transition">{submitting ? 'Adding...' : 'Add Product'}</button>
    </form>
    <ToastPortal />
  </div>
  );
}