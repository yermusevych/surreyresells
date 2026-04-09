'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import { X } from 'lucide-react';
import { Product } from '@/types';

const schema = z.object({
  name: z.string().min(1),
  price: z.number().min(0),
  condition: z.enum(['New', 'Like New', 'Good', 'Fair', 'Poor']),
  description: z.string().min(1),
});

type FormData = z.infer<typeof schema>;
type ImagePreview = { data: string; file: File };

interface EditProductFormProps {
  product: Product;
  onUpdated: (product: Product) => void;
  onCancel: () => void;
}

export default function EditProductForm({ product, onUpdated, onCancel }: EditProductFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>(product.images || []);
  const [newImagePreviews, setNewImagePreviews] = useState<ImagePreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product.name,
      price: product.price,
      condition: product.condition,
      description: product.description,
    },
  });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      // Upload new images if any
      let uploadedUrls: string[] = [];
      if (newImagePreviews.length > 0) {
        const formData = new FormData();
        newImagePreviews.forEach(preview => {
          formData.append('files', preview.file);
        });

        const uploadResponse = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok) {
          throw new Error(uploadResult.error || 'Failed to upload images');
        }

        uploadedUrls = uploadResult.urls;
      }

      // Combine existing and new images
      const allImages = [...existingImages, ...uploadedUrls];

      const response = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          price: data.price,
          condition: data.condition,
          description: data.description,
          images: allImages,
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
        images: allImages,
        updatedAt: new Date(),
      });
      reset(data);
      onCancel();
    } catch (error) {
      alert(`Error updating product: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    setSubmitting(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) {
        alert('Only image files are allowed');
        continue;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = (event.target as FileReader)?.result;
        if (typeof result === 'string') {
          setNewImagePreviews(prev => [...prev, {
            data: result,
            file,
          }]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  return (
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

      {/* Current Images */}
      {existingImages.length > 0 && (
        <div className="mb-4">
          <p className="text-white font-semibold mb-2">Current Images</p>
          <div className="grid grid-cols-3 gap-3">
            {existingImages.map((url, index) => (
              <div key={index} className="relative group">
                <Image
                  src={url}
                  alt={`Image ${index}`}
                  width={150}
                  height={150}
                  className="w-full h-32 object-cover rounded border border-neon-green/30"
                />
                <button
                  type="button"
                  onClick={() => removeExistingImage(index)}
                  className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 p-1 rounded opacity-0 group-hover:opacity-100 transition"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add New Images */}
      <div className="mb-4">
        <label className="block text-white font-semibold mb-2">Add More Images</label>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleImageSelect}
          className="w-full p-3 bg-gray-800 border border-neon-green/20 rounded text-white"
        />
      </div>

      {/* New Image Previews */}
      {newImagePreviews.length > 0 && (
        <div className="mb-4">
          <p className="text-white font-semibold mb-2">New Images ({newImagePreviews.length})</p>
          <div className="grid grid-cols-3 gap-3">
            {newImagePreviews.map((preview, index) => (
              <div key={index} className="relative group">
                <Image
                  src={preview.data}
                  alt={`Preview ${index}`}
                  width={150}
                  height={150}
                  className="w-full h-32 object-cover rounded border border-neon-green/30"
                />
                <button
                  type="button"
                  onClick={() => removeNewImage(index)}
                  className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 p-1 rounded opacity-0 group-hover:opacity-100 transition"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button type="submit" disabled={submitting} className="bg-neon-green text-black px-6 py-2 rounded font-semibold hover:bg-opacity-80 transition">{submitting ? 'Saving...' : 'Save Changes'}</button>
    </form>
  );
}
