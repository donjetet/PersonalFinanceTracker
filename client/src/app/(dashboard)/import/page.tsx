'use client';

import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useReducer } from 'react';
import toast from 'react-hot-toast';
import { CsvDropzone } from '@/components/import/CsvDropzone';
import { PageBody, PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button, LinkButton } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Stepper } from '@/components/ui/Stepper';
import { Table, TableWrap, Td, Th, Tr } from '@/components/ui/Table';
import { useCategories } from '@/hooks/useCategories';
import api from '@/lib/api';
import { errorMessage } from '@/lib/utils';

type Step = 'UPLOAD' | 'MAP' | 'PREVIEW' | 'DONE';

const STEPS: { key: Step; label: string }[] = [
  { key: 'UPLOAD', label: 'Upload' },
  { key: 'MAP', label: 'Map columns' },
  { key: 'PREVIEW', label: 'Review' },
  { key: 'DONE', label: 'Done' },
];

interface Mapping {
  type: string;
  amount: string;
  description: string;
  date: string;
  categoryId: string;
  notes: string;
}

interface State {
  step: Step;
  file: File | null;
  headers: string[];
  preview: Record<string, string>[];
  totalRows: number;
  mapping: Mapping;
  result: { inserted: number; skipped: number } | null;
  isLoading: boolean;
}

type Action =
  | { type: 'SET_FILE'; file: File }
  | {
      type: 'SET_PREVIEW';
      headers: string[];
      preview: Record<string, string>[];
      totalRows: number;
      mapping: Partial<Mapping>;
    }
  | { type: 'SET_MAPPING'; key: keyof Mapping; value: string }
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
    case 'SET_FILE':
      return { ...state, file: action.file };
    case 'SET_PREVIEW':
      return {
        ...state,
        headers: action.headers,
        preview: action.preview,
        totalRows: action.totalRows,
        mapping: { ...state.mapping, ...action.mapping },
        step: 'MAP',
      };
    case 'SET_MAPPING':
      return { ...state, mapping: { ...state.mapping, [action.key]: action.value } };
    case 'SET_STEP':
      return { ...state, step: action.step };
    case 'SET_LOADING':
      return { ...state, isLoading: action.value };
    case 'SET_RESULT':
      return { ...state, result: action.result, step: 'DONE' };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

/** Header names we can recognise, so the mapping arrives mostly filled in. */
const HEADER_HINTS: Record<keyof Omit<Mapping, 'categoryId'>, RegExp> = {
  type: /^(type|kind|direction|debit\/credit)$/i,
  amount: /^(amount|value|total|sum|price)$/i,
  description: /^(description|desc|details|name|memo|payee|merchant)$/i,
  date: /^(date|transaction date|posted|when)$/i,
  notes: /^(notes?|comment|remark)$/i,
};

function guessMapping(headers: string[]): Partial<Mapping> {
  const guess: Partial<Mapping> = {};
  for (const [field, pattern] of Object.entries(HEADER_HINTS)) {
    const match = headers.find((header) => pattern.test(header.trim()));
    if (match) guess[field as keyof Mapping] = match;
  }
  return guess;
}

const REQUIRED_FIELDS: (keyof Mapping)[] = [
  'type',
  'amount',
  'description',
  'date',
  'categoryId',
];

export default function ImportPage() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { data: categories } = useCategories();

  const stepIndex = STEPS.findIndex((step) => step.key === state.step);

  const handleFile = async (file: File) => {
    dispatch({ type: 'SET_FILE', file });
    dispatch({ type: 'SET_LOADING', value: true });
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/import/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      dispatch({
        type: 'SET_PREVIEW',
        headers: data.headers,
        preview: data.preview,
        totalRows: data.totalRows,
        mapping: guessMapping(data.headers),
      });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not read that CSV file'));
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
    } catch (err) {
      toast.error(errorMessage(err, 'The import failed'));
    } finally {
      dispatch({ type: 'SET_LOADING', value: false });
    }
  };

  const columnOptions = (placeholder: string) => [
    { value: '', label: placeholder },
    ...state.headers.map((header) => ({ value: header, label: header })),
  ];

  const missingFields = REQUIRED_FIELDS.filter((field) => !state.mapping[field]);

  return (
    <>
      <PageHeader
        title="Import CSV"
        description="Bring in transactions from your bank or another app"
      />

      <PageBody width="narrow" className="space-y-4">
        <Stepper steps={STEPS} current={stepIndex} />

        {state.step === 'UPLOAD' && (
          <>
            <CsvDropzone onFile={handleFile} isLoading={state.isLoading} />
            <Alert tone="info" title="What your file needs">
              One row per transaction, with columns for date, description, amount and type
              (income or expense). Column names can be anything — you will map them next.
            </Alert>
          </>
        )}

        {state.step === 'MAP' && (
          <Card className="space-y-4">
            <CardHeader
              as="h2"
              title="Map your columns"
              description={`${state.totalRows} rows found in ${state.file?.name ?? 'your file'}`}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Date"
                required
                options={columnOptions('Select a column')}
                value={state.mapping.date}
                onChange={(event) =>
                  dispatch({ type: 'SET_MAPPING', key: 'date', value: event.target.value })
                }
              />
              <Select
                label="Amount"
                required
                options={columnOptions('Select a column')}
                value={state.mapping.amount}
                onChange={(event) =>
                  dispatch({ type: 'SET_MAPPING', key: 'amount', value: event.target.value })
                }
              />
              <Select
                label="Description"
                required
                options={columnOptions('Select a column')}
                value={state.mapping.description}
                onChange={(event) =>
                  dispatch({ type: 'SET_MAPPING', key: 'description', value: event.target.value })
                }
              />
              <Select
                label="Type"
                required
                hint="The column holding income or expense."
                options={columnOptions('Select a column')}
                value={state.mapping.type}
                onChange={(event) =>
                  dispatch({ type: 'SET_MAPPING', key: 'type', value: event.target.value })
                }
              />
              <Select
                label="Notes"
                hint="Optional."
                options={columnOptions('Skip this field')}
                value={state.mapping.notes}
                onChange={(event) =>
                  dispatch({ type: 'SET_MAPPING', key: 'notes', value: event.target.value })
                }
              />
              <Select
                label="Category for every row"
                required
                hint="Applied to all imported rows. You can re-categorise later."
                options={[
                  { value: '', label: 'Select a category' },
                  ...(categories ?? []).map((category) => ({
                    value: category.id,
                    label: category.name,
                  })),
                ]}
                value={state.mapping.categoryId}
                onChange={(event) =>
                  dispatch({ type: 'SET_MAPPING', key: 'categoryId', value: event.target.value })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-ink-200 pt-4">
              <Button variant="ghost" icon={ArrowLeft} onClick={() => dispatch({ type: 'RESET' })}>
                Start over
              </Button>
              <Button
                iconAfter={ArrowRight}
                disabled={missingFields.length > 0}
                onClick={() => dispatch({ type: 'SET_STEP', step: 'PREVIEW' })}
              >
                Review import
              </Button>
            </div>
          </Card>
        )}

        {state.step === 'PREVIEW' && (
          <div className="space-y-4">
            <Card>
              <CardHeader
                as="h2"
                title="Review before importing"
                description={`The first ${state.preview.length} of ${state.totalRows} rows`}
              />
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                {(
                  [
                    ['Date', state.mapping.date],
                    ['Amount', state.mapping.amount],
                    ['Description', state.mapping.description],
                    ['Type', state.mapping.type],
                    ['Notes', state.mapping.notes || 'Not imported'],
                    [
                      'Category',
                      categories?.find((category) => category.id === state.mapping.categoryId)
                        ?.name ?? '',
                    ],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-ink-500">{label}</dt>
                    <dd className="truncate font-medium text-ink-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>

            <TableWrap>
              <Table caption="Preview of the rows to import">
                <thead>
                  <tr>
                    {state.headers.map((header) => (
                      <Th key={header}>{header}</Th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {state.preview.map((row, index) => (
                    <Tr key={index}>
                      {state.headers.map((header) => (
                        <Td key={header} className="whitespace-nowrap text-ink-600">
                          {row[header]}
                        </Td>
                      ))}
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>

            <div className="flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                icon={ArrowLeft}
                onClick={() => dispatch({ type: 'SET_STEP', step: 'MAP' })}
              >
                Back to mapping
              </Button>
              <Button onClick={handleConfirm} isLoading={state.isLoading}>
                Import {state.totalRows} rows
              </Button>
            </div>
          </div>
        )}

        {state.step === 'DONE' && state.result && (
          <Card className="text-center">
            <span
              aria-hidden="true"
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-positive-50 text-positive-600"
            >
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <h2 className="mt-3 text-lg font-semibold">Import complete</h2>
            <p className="mt-1 text-base text-ink-600">
              <span className="tabular font-semibold text-ink-900">{state.result.inserted}</span>{' '}
              transactions imported
              {state.result.skipped > 0 && (
                <>
                  {', '}
                  <span className="tabular font-semibold text-caution-700">
                    {state.result.skipped}
                  </span>{' '}
                  rows skipped because they could not be read
                </>
              )}
              .
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <LinkButton href="/transactions" variant="primary" iconAfter={ArrowRight}>
                View transactions
              </LinkButton>
              <Button variant="secondary" onClick={() => dispatch({ type: 'RESET' })}>
                Import another file
              </Button>
            </div>
          </Card>
        )}
      </PageBody>
    </>
  );
}
