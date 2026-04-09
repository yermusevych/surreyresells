'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import { X } from 'lucide-react';

const schema = z.object({
  name: z.string().min(1),
  price: z.number().min(0),
  condition: z.enum(['New', 'Like New', 'Good', 'Fair', 'Poor']),
  description: z.string().min(1),
});

type FormData = z.infer<typeof schema>;
type ImagePreview = { data: string; file: File };

export default function ProductForm() {
  const [submitting, setSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      // Upload images if any
      let uploadedUrls: string[] = [];
      if (imagePreviews.length > 0) {
        const formData = new FormData();
        imagePreviews.forEach(preview => {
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

      // Create product
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          price: data.price,
          condition: data.condition,
          description: data.description,
          images: uploadedUrls,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to add product');
      }

      reset();
      setImagePreviews([]);
      alert('Product added!');
      window.location.reload();
    } catch (error) {
      alert(`Error adding product: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
          setImagePreviews(prev => [...prev, {
            data: result,
            file,
          }]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  return (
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

      {/* Image Upload */}
      <div className="mb-4">
        <label className="block text-white font-semibold mb-2">Product Images</label>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleImageSelect}
          className="w-full p-3 bg-gray-800 border border-neon-green/20 rounded text-white"
        />
        <p className="text-gray-400 text-sm mt-1">You can select multiple images at once</p>
      </div>

      {/* Image Previews */}
      {imagePreviews.length > 0 && (
        <div className="mb-4">
          <p className="text-white font-semibold mb-2">Selected Images ({imagePreviews.length})</p>
          <div className="grid grid-cols-3 gap-3">
            {imagePreviews.map((preview, index) => (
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
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 p-1 rounded opacity-0 group-hover:opacity-100 transition"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button type="submit" disabled={submitting} className="bg-neon-green text-black px-6 py-2 rounded font-semibold hover:bg-opacity-80 transition">{submitting ? 'Adding...' : 'Add Product'}</button>
    </form>
  );
}