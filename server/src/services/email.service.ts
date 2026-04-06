import { transporter } from '../config/mailer';
import { env } from '../config/env';

export async function sendBudgetAlert(
  userEmail: string,
  userName: string,
  categoryName: string,
  spent: number,
  limit: number,
) {
  if (!transporter) return;

  const percent = Math.round((spent / limit) * 100);

  try {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: userEmail,
      subject: `Budget Alert: ${categoryName} at ${percent}%`,
      html: `
        <h2>Budget Alert</h2>
        <p>Hi ${userName},</p>
        <p>Your <strong>${categoryName}</strong> budget has reached <strong>${percent}%</strong>.</p>
        <p>Spent: $${spent.toFixed(2)} / $${limit.toFixed(2)}</p>
        <p>Log in to your Finance Tracker to review your spending.</p>
      `,
    });
  } catch (err) {
    console.error('Failed to send budget alert email:', err);
  }
}
