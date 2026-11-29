import React from 'react';
import { Check } from 'lucide-react';
import { PREDEFINED_COLORS } from '../../constants/colors';
import { cn } from '../../utils/cn';

interface ColorSwatchesProps {
  value: string;
  onChange: (color: string) => void;
  className?: string;
}

export const ColorSwatches: React.FC<ColorSwatchesProps> = ({ value, onChange, className }) => (
  <div className={cn('grid grid-cols-8 gap-1.5', className)}>
    {PREDEFINED_COLORS.map((color) => (
      <button
        key={color}
        type="button"
        title={color}
        onClick={() => onChange(color)}
        className={cn(
          'relative flex size-6 items-center justify-center rounded-md ring-1 ring-slate-900/10 transition hover:scale-110',
          value === color && 'ring-2 ring-indigo-500 ring-offset-1 ring-offset-white dark:ring-offset-slate-900'
        )}
        style={{ backgroundColor: color }}
      >
        {value === color && <Check size={12} className="text-slate-800" />}
      </button>
    ))}
  </div>
);
