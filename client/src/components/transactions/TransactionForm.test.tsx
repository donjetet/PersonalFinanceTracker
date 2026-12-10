import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Transaction } from '@/types';
import { TransactionForm } from './TransactionForm';

// vi.mock factories are hoisted above the imports, so their spies must be too.
const { create, update, toastError } = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('@/hooks/useCategories', () => ({
  useCategories: () => ({
    data: [
      { id: 'cat_food', name: 'Food & Dining' },
      { id: 'cat_salary', name: 'Salary' },
    ],
  }),
}));
vi.mock('@/hooks/useTransactions', () => ({
  useCreateTransaction: () => ({ mutateAsync: create }),
  useUpdateTransaction: () => ({ mutateAsync: update }),
}));
vi.mock('@/providers/CurrencyProvider', () => ({ useCurrency: () => ({ symbol: '€' }) }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: toastError } }));

/** What the form sends for a date picked in the browser: noon local time, so no time zone can move it to another day. */
const noonOn = (date: string) => new Date(`${date}T12:00:00`).toISOString();

function setup(transaction?: Transaction) {
  const user = userEvent.setup();
  const onSuccess = vi.fn();
  render(<TransactionForm transaction={transaction} onSuccess={onSuccess} onCancel={vi.fn()} />);
  return {
    user,
    onSuccess,
    amount: screen.getByLabelText(/^amount/i),
    date: screen.getByLabelText(/^date/i),
    description: screen.getByLabelText(/^description/i),
    category: screen.getByLabelText(/^category/i),
    notes: screen.getByLabelText(/^notes/i),
  };
}

async function fillValidExpense(fields: ReturnType<typeof setup>) {
  const { user } = fields;
  await user.type(fields.amount, '42.50');
  await user.clear(fields.date);
  await user.type(fields.date, '2026-03-15');
  await user.type(fields.description, 'Weekly groceries');
  await user.selectOptions(fields.category, 'cat_food');
}

beforeEach(() => {
  create.mockReset().mockResolvedValue({});
  update.mockReset().mockResolvedValue({});
  toastError.mockReset();
});

describe('TransactionForm', () => {
  it('requires an amount, a description and a category', async () => {
    const { user, amount, description, category } = setup();

    await user.click(screen.getByRole('button', { name: 'Add transaction' }));

    // Each message is attached to its field, so screen readers announce it there.
    expect(await screen.findByText('Enter an amount greater than zero')).toBeInTheDocument();
    expect(amount).toHaveAccessibleDescription('Enter an amount greater than zero');
    expect(description).toHaveAccessibleDescription('Add a short description');
    expect(category).toHaveAccessibleDescription('Choose a category');
    expect(create).not.toHaveBeenCalled();
  });

  it('rejects a zero amount', async () => {
    const fields = setup();
    await fillValidExpense(fields);
    await fields.user.clear(fields.amount);
    await fields.user.type(fields.amount, '0');

    await fields.user.click(screen.getByRole('button', { name: 'Add transaction' }));

    expect(await screen.findByText('Enter an amount greater than zero')).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it('sends a numeric amount, a noon timestamp and no empty notes', async () => {
    const fields = setup();
    await fillValidExpense(fields);
    await fields.user.type(fields.notes, '   ');

    await fields.user.click(screen.getByRole('button', { name: 'Add transaction' }));

    expect(create).toHaveBeenCalledWith({
      type: 'EXPENSE',
      amount: 42.5,
      description: 'Weekly groceries',
      categoryId: 'cat_food',
      date: noonOn('2026-03-15'),
      notes: undefined,
    });
    expect(fields.onSuccess).toHaveBeenCalled();
  });

  it('records income when the type is switched', async () => {
    const fields = setup();
    await fields.user.click(screen.getByRole('radio', { name: 'Income' }));
    await fillValidExpense(fields);
    await fields.user.type(fields.notes, '  March payslip  ');

    await fields.user.click(screen.getByRole('button', { name: 'Add transaction' }));

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'INCOME', notes: 'March payslip' }),
    );
  });

  it('updates an existing transaction instead of creating one', async () => {
    const existing = {
      id: 'tx_1',
      type: 'EXPENSE',
      amount: 18,
      description: 'Cinema',
      notes: null,
      date: noonOn('2026-03-01'),
      categoryId: 'cat_food',
    } as unknown as Transaction;
    const fields = setup(existing);

    await fields.user.clear(fields.amount);
    await fields.user.type(fields.amount, '21');
    await fields.user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(create).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'tx_1', amount: 21, date: noonOn('2026-03-01') }),
    );
  });

  it('keeps the form open and reports the error when saving fails', async () => {
    create.mockRejectedValue({ response: { data: { message: 'Category not found' } } });
    const fields = setup();
    await fillValidExpense(fields);

    await fields.user.click(screen.getByRole('button', { name: 'Add transaction' }));

    expect(toastError).toHaveBeenCalledWith('Category not found');
    expect(fields.onSuccess).not.toHaveBeenCalled();
  });
});
