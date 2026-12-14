import React from 'react';
import { cn } from '@/lib/utils';

export function Avatar({ src, name = 'User', className }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn('h-11 w-11 rounded-full object-cover border border-slate-200', className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 border border-indigo-200',
        className
      )}
    >
      {initials || 'U'}
    </div>
  );
}
