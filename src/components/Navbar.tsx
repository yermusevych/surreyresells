'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export default function Navbar() {
  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-black/80 backdrop-blur-md border-b border-neon-green/20 fixed top-0 w-full z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-bold text-neon-green glow">Surrey Resells</span>
          </Link>
          <div className="flex space-x-8 items-center">
            <Link href="/" className="text-white hover:text-neon-green transition-colors duration-300">Home</Link>
            <Link href="/shop" className="text-white hover:text-neon-green transition-colors duration-300">Shop</Link>
            <Link href="/requests" className="text-white hover:text-neon-green transition-colors duration-300">Requests</Link>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}