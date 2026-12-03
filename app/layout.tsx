import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClothingBrand XR',
  description: 'Explore the ClothingBrand 3D showroom and shop the collection.',
  icons: { icon: '/clothingbrand-icon.svg', apple: '/clothingbrand-icon.svg' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
