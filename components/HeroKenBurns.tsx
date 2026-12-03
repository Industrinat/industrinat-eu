'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const images = [
  '/images/hero/IMG_11121.webp',
  '/images/hero/IMG_3700.webp',
  '/images/hero/IMG_2302.webp',
  '/images/hero/IMG_2879.webp',
  '/images/hero/IMG_3363.webp',
];

const animations = [
  'animate-kb-1',
  'animate-kb-2',
  'animate-kb-3',
  'animate-kb-4',
  'animate-kb-5',
];

export default function HeroKenBurns() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    // Bildspel - körs alltid men bilderna är dolda på mobil via CSS
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* MOBIL: Endast första bilden - laddas bara under 768px */}
      <div className="md:hidden absolute inset-0">
        <Image
          src={images[0]}
          alt="Industrinät - Skyddsnät"
          fill
          className="object-cover"
          priority
          fetchPriority="high"
          sizes="(max-width: 768px) 100vw, 0px"
          quality={70}
        />
      </div>

      {/* DESKTOP: Bildspel - laddas bara från 768px och uppåt */}
      <div className="hidden md:block absolute inset-0">
        {images.map((src, index) => (
          <div
            key={src}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Image
              src={src}
              alt={`Industrinät - Skyddsnät ${index + 1}`}
              fill
              className={`object-cover ${index === currentIndex ? animations[index] : ''}`}
              priority={index === 0}
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : undefined}
              sizes="(max-width: 768px) 0px, (max-width: 1200px) 100vw, 1920px"
              quality={75}
            />
          </div>
        ))}
      </div>

      {/* Overlay och innehåll */}
      <div className="absolute inset-0 bg-black/40" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white px-4 max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Skyddsnät som räddar liv
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Skyddsnät, installation och rådgivning för industrin
          </p>
          <p className="-mt-4 mb-6">
            <Link
              href="/fallskyddsnat"
              className="inline-block py-3 text-lg font-semibold text-white underline decoration-orange-500 decoration-2 underline-offset-4 hover:text-orange-300 transition-colors"
            >
              Fallskyddsnät enligt EN 1263-1
            </Link>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/kontakt"
              className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 rounded-lg transition-colors"
            >
              Kontakta oss
            </a>
            <a
              href="/skyddsnat"
              className="inline-block bg-white/20 hover:bg-white/30 text-white font-semibold px-8 py-4 rounded-lg transition-colors border border-white/50"
            >
              Våra produkter
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
