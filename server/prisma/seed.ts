import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', icon: 'utensils', color: '#cc4436' },
  { name: 'Transportation', icon: 'bus', color: '#3f6dc9' },
  { name: 'Housing', icon: 'home', color: '#8b5cb8' },
  { name: 'Utilities', icon: 'lightbulb', color: '#b8811a' },
  { name: 'Healthcare', icon: 'stethoscope', color: '#0f8a9b' },
  { name: 'Entertainment', icon: 'film', color: '#9b4f72' },
  { name: 'Shopping', icon: 'bag', color: '#a8763f' },
  { name: 'Education', icon: 'education', color: '#5b7a9e' },
  { name: 'Travel', icon: 'plane', color: '#0f8a9b' },
  { name: 'Personal Care', icon: 'scissors', color: '#8b5cb8' },
  { name: 'Salary', icon: 'briefcase', color: '#17945f' },
  { name: 'Freelance', icon: 'laptop', color: '#0f7a4d' },
  { name: 'Investment', icon: 'chart', color: '#3f6dc9' },
  { name: 'Gifts', icon: 'gift', color: '#9b4f72' },
  { name: 'Other', icon: 'tag', color: '#6b7382' },
];

export async function seedDefaultCategories(userId: string) {
  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map((cat) => ({
      ...cat,
      userId,
      isSystem: true,
    })),
    skipDuplicates: true,
  });
}

async function main() {
  console.log('Seed complete (run per-user via auth service)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
