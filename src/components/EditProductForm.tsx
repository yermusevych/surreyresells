'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Product } from '@/types';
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

interface EditProductFormProps {
  product: Product;
  onUpdated: (product: Product) => void;
  onCancel: () => void;
}

export default function EditProductForm({ product, onUpdated, onCancel }: EditProductFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const { showToast, ToastPortal } = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product.name,
      price: product.price,
      condition: product.condition,
      description: product.description,
      imageUrl: product.images?.[0] ?? '',
    },
  });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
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
        throw new Error(result.error || 'Failed to update product');
      }

      onUpdated({
        ...product,
        name: data.name,
        price: data.price,
        condition: data.condition,
        description: data.description,
        images: data.imageUrl ? [data.imageUrl] : [],
        updatedAt: new Date(),
      });
      reset(data);
      showToast('Product updated successfully!', 'success');
      onCancel();
    } catch (error) {
      showToast(`Error updating product: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
    setSubmitting(false);
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="bg-gray-900/60 backdrop-blur-sm border border-neon-green/20 p-6 rounded-lg mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-neon-green">Edit Product</h2>
        <button type="button" onClick={onCancel} className="text-white hover:text-neon-green transition">Cancel</button>
      </div>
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
      <button type="submit" disabled={submitting} className="bg-neon-green text-black px-6 py-2 rounded font-semibold hover:bg-opacity-80 transition">{submitting ? 'Saving...' : 'Save Changes'}</button>
    </form>
    <ToastPortal />
  </div>
  );
}