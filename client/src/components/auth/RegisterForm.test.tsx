import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RegisterForm } from './RegisterForm';

const signUp = vi.fn();
const push = vi.fn();

vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ register: signUp }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

function setup() {
  const user = userEvent.setup();
  render(<RegisterForm />);
  return {
    user,
    name: screen.getByLabelText(/^name/i),
    email: screen.getByLabelText(/^email/i),
    password: screen.getByLabelText(/^password/i),
    submit: screen.getByRole('button', { name: 'Create account' }),
  };
}

beforeEach(() => {
  signUp.mockReset();
  push.mockReset();
});

describe('RegisterForm', () => {
  it('shows a message for every empty field and does not submit', async () => {
    const { user, submit } = setup();

    await user.click(submit);

    expect(await screen.findByText('Use at least 2 characters')).toBeInTheDocument();
    expect(screen.getByText('Enter your email')).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters')).toBeInTheDocument();
    expect(signUp).not.toHaveBeenCalled();
  });

  it('links each error to its field for screen readers', async () => {
    const { user, email, submit } = setup();

    await user.type(email, 'not-an-email');
    await user.click(submit);

    const message = await screen.findByText('Enter a valid email address');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAttribute('aria-describedby', message.id);
  });

  it('creates the account and goes to the dashboard', async () => {
    signUp.mockResolvedValue(undefined);
    const { user, name, email, password, submit } = setup();

    await user.type(name, 'Alex Doe');
    await user.type(email, 'alex@example.com');
    await user.type(password, 'correct-horse-1');
    await user.click(submit);

    expect(signUp).toHaveBeenCalledWith('Alex Doe', 'alex@example.com', 'correct-horse-1');
    expect(push).toHaveBeenCalledWith('/dashboard');
  });

  it('shows the server message when sign-up fails and stays on the page', async () => {
    signUp.mockRejectedValue({ response: { data: { message: 'Email already in use' } } });
    const { user, name, email, password, submit } = setup();

    await user.type(name, 'Alex Doe');
    await user.type(email, 'alex@example.com');
    await user.type(password, 'correct-horse-1');
    await user.click(submit);

    expect(await screen.findByText('Email already in use')).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
