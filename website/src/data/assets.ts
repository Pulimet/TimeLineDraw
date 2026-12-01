import type { Shot } from './content';

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const asset = (path: string) => `${base}${path.replace(/^\//, '')}`;

export const shotSrc = (shot: Shot, theme: 'light' | 'dark') => {
  const file = `screenshots/${shot.name}-${theme}`;
  return { src: asset(`${file}.webp`), srcset: `${asset(`${file}.webp`)} 1x, ${asset(`${file}@2x.webp`)} 2x` };
};

export const shotSize = (shot: Shot) => (shot.mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 });
