import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

interface SearchableSelectProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Search or select...',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filtered = options.filter((opt) =>
    opt.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-sage-200 bg-white text-sm text-charcoal-900 flex items-center justify-between gap-2 hover:border-forest-500 transition text-left"
      >
        <span className={value ? 'truncate' : 'text-charcoal-700/50 truncate'}>
          {value || placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-sage-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full rounded-xl border border-sage-200 bg-white shadow-elevated overflow-hidden animate-fade-up">
          <div className="p-2 border-b border-sage-100 flex items-center gap-2 bg-ivory-50">
            <Search className="w-4 h-4 text-sage-500 shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-transparent text-sm text-charcoal-900 focus:outline-none focus:ring-0"
            />
          </div>
          <ul className="max-h-52 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3.5 py-2 text-xs text-sage-500">No matches found</li>
            ) : (
              filtered.map((opt) => {
                const selected = opt === value;
                return (
                  <li key={opt}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(opt);
                        setQuery('');
                        setOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-sm text-left flex items-center justify-between transition ${
                        selected
                          ? 'bg-forest-50 text-forest-800 font-semibold'
                          : 'text-charcoal-800 hover:bg-sage-50'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <Check className="w-4 h-4 text-forest-700 shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
