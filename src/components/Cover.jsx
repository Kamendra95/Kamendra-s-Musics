import { useState } from 'react';

const DEFAULT_COVER = '/images/default-cover.svg';

export default function Cover({ src, alt = '', className = '' }) {
  const [fallback, setFallback] = useState(false);
  return (
    <img
      src={fallback || !src ? DEFAULT_COVER : src}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setFallback(true)}
    />
  );
}
