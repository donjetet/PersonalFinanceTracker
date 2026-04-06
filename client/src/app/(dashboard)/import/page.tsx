'use client';

import { useReducer } from 'react';
import toast from 'react-hot-toast';
import { Topbar } from '@/components/layout/Topbar';
import { CsvDropzone } from '@/components/import/CsvDropzone';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useCategories } from '@/hooks/useCategories';
import api from '@/lib/api';

type Step = 'UPLOAD' | 'MAP' | 'PREVIEW' | 'DONE';

interface State {
  step: Step;
  file: File | null;
  headers: string[];
  preview: Record<string, string>[];
  totalRows: number;
  mapping: {
    type: string;
    amount: string;
    description: string;
    date: string;
    categoryId: string;
    notes: string;
  };
  result: { inserted: number; skipped: number } | null;
  isLoading: boolean;
}

type Action =
  | { type: 'SET_FILE'; file: File }
  | { type: 'SET_PREVIEW'; headers: string[]; preview: Record<string, string>[]; totalRows: number }
  | { type: 'SET_MAPPING'; key: string; value: string }
  | { type: 'SET_STEP'; step: Step }
  | { type: 'SET_LOADING'; value: boolean }
  | { type: 'SET_RESULT'; result: { inserted: number; skipped: number } }
  | { type: 'RESET' };

const initialState: State = {
  step: 'UPLOAD',
  file: null,
  headers: [],
  preview: [],
  totalRows: 0,
  mapping: { type: '', amount: '', description: '', date: '', categoryId: '', notes: '' },
  result: null,
  isLoading: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_FILE': return { ...state, file: action.file };
    case 'SET_PREVIEW': return { ...state, headers: action.headers, preview: action.preview, totalRows: action.totalRows, step: 'MAP' };
    case 'SET_MAPPING': return { ...state, mapping: { ...state.mapping, [action.key]: action.value } };
    case 'SET_STEP': return { ...state, step: action.step };
    case 'SET_LOADING': return { ...state, isLoading: action.value };
    case 'SET_RESULT': return { ...state, result: action.result, step: 'DONE' };
    case 'RESET': return { ...initialState };
    default: return state;
  }
}

export default function ImportPage() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { data: categories } = useCategories();

  const handleFile = async (file: File) => {
    dispatch({ type: 'SET_FILE', file });
    dispatch({ type: 'SET_LOADING', value: true });
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/import/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      dispatch({ type: 'SET_PREVIEW', headers: data.headers, preview: data.preview, totalRows: data.totalRows });
    } catch {
      toast.error('Failed to parse CSV');
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  };

  const handleConfirm = async () => {
    if (!state.file) return;
    dispatch({ type: 'SET_LOADING', value: true });
    try {
      const formData = new FormData();
      formData.append('file', state.file);
      formData.append('mapping', JSON.stringify(state.mapping));
      const { data } = await api.post('/import/confirm', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      dispatch({ type: 'SET_RESULT', result: data });
      toast.success(`Imported ${data.inserted} transactions`);
    } catch {
      toast.error('Import failed');
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  };

  const headerOptions = [
    { value: '', label: '-- select column --' },
    ...state.headers.map((h) => ({ value: h, label: h })),
  ];

  const categoryOptions = [
    { value: '', label: '-- select category --' },
    ...(categories?.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` })) ?? []),
  ];

  return (
    <div>
      <Topbar title="Import CSV" />
      <div className="p-4 sm:p-6 max-w-2xl">
        <div className="mb-6 flex items-center gap-2 text-sm">
          {(['UPLOAD', 'MAP', 'PREVIEW', 'DONE'] as Step[]).map((s, i) => (
            <span key={s} className={`flex items-center gap-2 ${state.step === s ? 'font-semibold text-blue-600' : 'text-gray-400'}`}>
              {i > 0 && <span>→</span>}
              {i + 1}. {s}
            </span>
          ))}
        </div>

        {state.step === 'UPLOAD' && (
          <CsvDropzone onFile={handleFile} />
        )}

        {state.step === 'MAP' && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
            <p className="text-sm text-gray-600">
              Found <strong>{state.totalRows}</strong> rows. Map your CSV columns:
            </p>
            <Select label="Type column" options={headerOptions} value={state.mapping.type}
              onChange={(e) => dispatch({ type: 'SET_MAPPING', key: 'type', value: e.target.value })} />
            <Select label="Amount column" options={headerOptions} value={state.mapping.amount}
              onChange={(e) => dispatch({ type: 'SET_MAPPING', key: 'amount', value: e.target.value })} />
            <Select label="Description column" options={headerOptions} value={state.mapping.description}
              onChange={(e) => dispatch({ type: 'SET_MAPPING', key: 'description', value: e.target.value })} />
            <Select label="Date column" options={headerOptions} value={state.mapping.date}
              onChange={(e) => dispatch({ type: 'SET_MAPPING', key: 'date', value: e.target.value })} />
            <Select label="Notes column (optional)" options={[{ value: '', label: '-- skip --' }, ...state.headers.map((h) => ({ value: h, label: h }))]} value={state.mapping.notes}
              onChange={(e) => dispatch({ type: 'SET_MAPPING', key: 'notes', value: e.target.value })} />
            <Select label="Default Category" options={categoryOptions} value={state.mapping.categoryId}
              onChange={(e) => dispatch({ type: 'SET_MAPPING', key: 'categoryId', value: e.target.value })} />
            <Button
              onClick={() => dispatch({ type: 'SET_STEP', step: 'PREVIEW' })}
              disabled={!state.mapping.type || !state.mapping.amount || !state.mapping.description || !state.mapping.date || !state.mapping.categoryId}
            >
              Preview →
            </Button>
          </div>
        )}

        {state.step === 'PREVIEW' && (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
              <table className="w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    {state.headers.map((h) => (
                      <th key={h} className="px-3 py-2 text-left font-medium text-gray-600">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {state.preview.map((row, i) => (
                    <tr key={i}>
                      {state.headers.map((h) => (
                        <td key={h} className="px-3 py-2 text-gray-700">{row[h]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-gray-500">Showing first 20 rows of {state.totalRows}</p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => dispatch({ type: 'SET_STEP', step: 'MAP' })}>
                ← Back
              </Button>
              <Button onClick={handleConfirm} isLoading={state.isLoading}>
                Import {state.totalRows} rows
              </Button>
            </div>
          </div>
        )}

        {state.step === 'DONE' && state.result && (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
            <span className="text-5xl">✅</span>
            <h3 className="mt-4 text-xl font-semibold">Import complete!</h3>
            <p className="mt-2 text-gray-600">
              <strong className="text-green-600">{state.result.inserted}</strong> transactions imported,{' '}
              <strong className="text-yellow-600">{state.result.skipped}</strong> skipped
            </p>
            <Button className="mt-6" onClick={() => dispatch({ type: 'RESET' })}>
              Import another file
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
