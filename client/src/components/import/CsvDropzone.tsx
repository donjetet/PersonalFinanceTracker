'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';

interface Props {
  onFile: (file: File) => void;
}

export function CsvDropzone({ onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handle = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      alert('Please upload a .csv file');
      return;
    }
    onFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handle(file);
      }}
      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-colors ${
        dragging ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-gray-50'
      }`}
    >
      <span className="text-4xl mb-3">📂</span>
      <p className="text-sm text-gray-600 mb-4">Drag & drop a CSV file here, or</p>
      <Button variant="secondary" onClick={() => inputRef.current?.click()}>
        Browse file
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handle(file);
        }}
      />
      <p className="mt-3 text-xs text-gray-400">Max 5MB. CSV only.</p>
    </div>
  );
}
