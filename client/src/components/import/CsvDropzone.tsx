'use client';

import { FileUp, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const MAX_BYTES = 5 * 1024 * 1024;

interface Props {
  onFile: (file: File) => void;
  isLoading?: boolean;
}

export function CsvDropzone({ onFile, isLoading }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const accept = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Only .csv files can be imported');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error('That file is larger than 5 MB');
      return;
    }
    onFile(file);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer.files[0];
        if (file) accept(file);
      }}
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center transition-colors',
        isDragging ? 'border-accent-400 bg-accent-50' : 'border-ink-300 bg-white',
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-100 text-ink-500"
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <FileUp className="h-5 w-5" />
        )}
      </span>
      <p className="mt-3 text-base font-medium text-ink-900">
        {isLoading ? 'Reading your file...' : 'Drop a CSV file here'}
      </p>
      <p className="mt-1 text-sm text-ink-500">Up to 5 MB. You will map the columns next.</p>
      <Button
        variant="secondary"
        className="mt-4"
        disabled={isLoading}
        onClick={() => inputRef.current?.click()}
      >
        Choose file
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) accept(file);
          // Reset so picking the same file twice still fires a change event.
          event.target.value = '';
        }}
      />
    </div>
  );
}
