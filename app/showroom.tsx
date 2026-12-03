'use client';

import { useEffect, useState } from 'react';
import { installStorefront } from './storefront';

export default function Showroom() {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    installStorefront();
    if (document.getElementById('showroom-runtime')) return;
    const script = document.createElement('script');
    script.type = 'module';
    script.id = 'showroom-runtime';
    script.src = '/assets/index-779a7a8a.js';
    script.onerror = () => setFailed(true);
    document.head.appendChild(script);
  }, []);

  return (
    <>
      <link rel="stylesheet" href="/assets/index-7ba8e05d.css" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css" />
      <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js" />
      <div id="root" />
      {failed && <p role="alert">The showroom could not load. Refresh to try again.</p>}
    </>
  );
}
