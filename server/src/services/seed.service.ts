import { prisma } from '../config/database';

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', icon: '🍔', color: '#FF6384' },
  { name: 'Transportation', icon: '🚗', color: '#36A2EB' },
  { name: 'Housing', icon: '🏠', color: '#FFCE56' },
  { name: 'Utilities', icon: '💡', color: '#4BC0C0' },
  { name: 'Healthcare', icon: '🏥', color: '#9966FF' },
  { name: 'Entertainment', icon: '🎬', color: '#FF9F40' },
  { name: 'Shopping', icon: '🛍️', color: '#FF6384' },
  { name: 'Education', icon: '📚', color: '#36A2EB' },
  { name: 'Travel', icon: '✈️', color: '#FFCE56' },
  { name: 'Personal Care', icon: '💅', color: '#4BC0C0' },
  { name: 'Salary', icon: '💼', color: '#22c55e' },
  { name: 'Freelance', icon: '💻', color: '#10b981' },
  { name: 'Investment', icon: '📈', color: '#3b82f6' },
  { name: 'Gifts', icon: '🎁', color: '#ec4899' },
  { name: 'Other', icon: '📌', color: '#94a3b8' },
];

export async function seedDefaultCategories(userId: string) {
  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { userId_name: { userId, name: cat.name } },
      update: {},
      create: { ...cat, userId, isSystem: true },
    });
  }
}
