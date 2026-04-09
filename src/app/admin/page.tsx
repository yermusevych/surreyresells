'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'admin' && password === 'password') {
      localStorage.setItem('admin', 'true');
      router.push('/admin/dashboard');
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <form onSubmit={handleLogin} className="bg-gray-900/50 backdrop-blur-sm border border-neon-green/20 p-8 rounded-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-neon-green glow mb-6 text-center">Admin Login</h1>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <input
          type="text"
          placeholder="Username"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full mb-4 p-3 bg-gray-800 border border-neon-green/20 rounded text-white"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full mb-6 p-3 bg-gray-800 border border-neon-green/20 rounded text-white"
          required
        />
        <button type="submit" className="w-full bg-neon-green text-black py-3 rounded font-semibold hover:bg-opacity-80 transition">Login</button>
      </form>
    </div>
  );
}