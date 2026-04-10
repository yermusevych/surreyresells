'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from './useToast';

const schema = z.object({
  name: z.string().min(1, 'Item name is required'),
  description: z.string().min(10, 'Please provide more details (at least 10 characters)'),
  contactInfo: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface RequestFormProps {
  onRequestAdded: () => void;
}

export default function RequestForm({ onRequestAdded }: RequestFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const { showToast, ToastPortal } = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit request');
      }

      reset();
      onRequestAdded();
      showToast('Request submitted successfully!', 'success');
    } catch (error) {
      showToast(`Error submitting request: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
    setSubmitting(false);
  };

  return (
    <div>
      <div className="bg-gray-900/50 backdrop-blur-sm border border-neon-green/20 p-6 rounded-lg sticky top-4">
        <h2 className="text-xl font-bold text-neon-green mb-4">Request an Item</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <input
            {...register('name')}
            placeholder="What item are you looking for?"
            className="w-full p-3 bg-gray-800 border border-neon-green/20 rounded text-white placeholder-gray-400"
            disabled={submitting}
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <textarea
            {...register('description')}
            placeholder="Describe the item, preferred condition, price range, etc."
            rows={4}
            className="w-full p-3 bg-gray-800 border border-neon-green/20 rounded text-white placeholder-gray-400 resize-none"
            disabled={submitting}
          />
          {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
        </div>

        <div>
          <input
            {...register('contactInfo')}
            placeholder="Your contact info (optional)"
            className="w-full p-3 bg-gray-800 border border-neon-green/20 rounded text-white placeholder-gray-400"
            disabled={submitting}
          />
          <p className="text-gray-400 text-sm mt-1">
            Snapchat username, email, or phone (optional)
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-neon-green text-black py-3 rounded font-semibold hover:bg-opacity-80 transition disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
      <ToastPortal />
    </div>
    </div>
  );
}