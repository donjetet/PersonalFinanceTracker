import {
  Baby,
  Banknote,
  BookOpen,
  Briefcase,
  Bus,
  Car,
  Clapperboard,
  Coffee,
  CreditCard,
  Dog,
  Dumbbell,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  HandCoins,
  Handshake,
  Heart,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  Lightbulb,
  type LucideIcon,
  Music,
  Package,
  PawPrint,
  Percent,
  PiggyBank,
  Plane,
  Receipt,
  Scissors,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Stethoscope,
  Tag,
  Ticket,
  TrendingUp,
  Truck,
  Umbrella,
  UtensilsCrossed,
  Wallet,
  Wifi,
  Wrench,
} from 'lucide-react';

export interface CategoryIconOption {
  key: string;
  label: string;
  Icon: LucideIcon;
}

/**
 * The full set a user can choose from. `key` is what gets stored on the
 * category record, so keys must stay stable.
 */
export const CATEGORY_ICONS: CategoryIconOption[] = [
  { key: 'utensils', label: 'Food & dining', Icon: UtensilsCrossed },
  { key: 'coffee', label: 'Coffee', Icon: Coffee },
  { key: 'cart', label: 'Groceries', Icon: ShoppingCart },
  { key: 'bag', label: 'Shopping', Icon: ShoppingBag },
  { key: 'shirt', label: 'Clothing', Icon: Shirt },
  { key: 'home', label: 'Housing', Icon: Home },
  { key: 'lightbulb', label: 'Utilities', Icon: Lightbulb },
  { key: 'wifi', label: 'Internet', Icon: Wifi },
  { key: 'phone', label: 'Phone', Icon: Smartphone },
  { key: 'car', label: 'Car', Icon: Car },
  { key: 'fuel', label: 'Fuel', Icon: Fuel },
  { key: 'bus', label: 'Transit', Icon: Bus },
  { key: 'truck', label: 'Delivery', Icon: Truck },
  { key: 'plane', label: 'Travel', Icon: Plane },
  { key: 'ticket', label: 'Events', Icon: Ticket },
  { key: 'film', label: 'Entertainment', Icon: Clapperboard },
  { key: 'music', label: 'Music', Icon: Music },
  { key: 'game', label: 'Games', Icon: Gamepad2 },
  { key: 'stethoscope', label: 'Healthcare', Icon: Stethoscope },
  { key: 'pulse', label: 'Fitness & health', Icon: HeartPulse },
  { key: 'dumbbell', label: 'Gym', Icon: Dumbbell },
  { key: 'scissors', label: 'Personal care', Icon: Scissors },
  { key: 'sparkles', label: 'Beauty', Icon: Sparkles },
  { key: 'book', label: 'Books', Icon: BookOpen },
  { key: 'education', label: 'Education', Icon: GraduationCap },
  { key: 'baby', label: 'Kids', Icon: Baby },
  { key: 'pet', label: 'Pets', Icon: PawPrint },
  { key: 'dog', label: 'Dog', Icon: Dog },
  { key: 'gift', label: 'Gifts', Icon: Gift },
  { key: 'heart', label: 'Donations', Icon: Heart },
  { key: 'umbrella', label: 'Insurance', Icon: Umbrella },
  { key: 'wrench', label: 'Repairs', Icon: Wrench },
  { key: 'receipt', label: 'Bills & fees', Icon: Receipt },
  { key: 'card', label: 'Card payments', Icon: CreditCard },
  { key: 'bank', label: 'Banking', Icon: Landmark },
  { key: 'briefcase', label: 'Salary', Icon: Briefcase },
  { key: 'laptop', label: 'Freelance', Icon: Laptop },
  { key: 'handshake', label: 'Business', Icon: Handshake },
  { key: 'chart', label: 'Investments', Icon: TrendingUp },
  { key: 'banknote', label: 'Cash', Icon: Banknote },
  { key: 'coins', label: 'Side income', Icon: HandCoins },
  { key: 'piggy', label: 'Savings', Icon: PiggyBank },
  { key: 'wallet', label: 'Allowance', Icon: Wallet },
  { key: 'percent', label: 'Interest', Icon: Percent },
  { key: 'package', label: 'Subscriptions', Icon: Package },
  { key: 'tag', label: 'Other', Icon: Tag },
];

const BY_KEY = new Map(CATEGORY_ICONS.map((o) => [o.key, o]));

/**
 * Categories created before the icon set existed store an emoji. Map the ones
 * the app seeded (and the common ones people pick) onto real icons so no
 * existing data has to be migrated.
 */
const EMOJI_ALIASES: Record<string, string> = {
  '\u{1F354}': 'utensils',
  '\u{1F355}': 'utensils',
  '\u{1F37D}': 'utensils',
  '\u{2615}': 'coffee',
  '\u{1F6D2}': 'cart',
  '\u{1F6CD}': 'bag',
  '\u{1F455}': 'shirt',
  '\u{1F3E0}': 'home',
  '\u{1F3E1}': 'home',
  '\u{1F4A1}': 'lightbulb',
  '\u{1F4F6}': 'wifi',
  '\u{1F4F1}': 'phone',
  '\u{1F697}': 'car',
  '\u{26FD}': 'fuel',
  '\u{1F68C}': 'bus',
  '\u{1F69A}': 'truck',
  '\u{2708}': 'plane',
  '\u{1F39F}': 'ticket',
  '\u{1F3AC}': 'film',
  '\u{1F3B5}': 'music',
  '\u{1F3AE}': 'game',
  '\u{1F3E5}': 'stethoscope',
  '\u{1F48A}': 'stethoscope',
  '\u{1F3CB}': 'dumbbell',
  '\u{1F485}': 'scissors',
  '\u{2728}': 'sparkles',
  '\u{1F4DA}': 'book',
  '\u{1F393}': 'education',
  '\u{1F476}': 'baby',
  '\u{1F43E}': 'pet',
  '\u{1F436}': 'dog',
  '\u{1F381}': 'gift',
  '\u{2764}': 'heart',
  '\u{2602}': 'umbrella',
  '\u{1F527}': 'wrench',
  '\u{1F9FE}': 'receipt',
  '\u{1F4B3}': 'card',
  '\u{1F3E6}': 'bank',
  '\u{1F4BC}': 'briefcase',
  '\u{1F4BB}': 'laptop',
  '\u{1F91D}': 'handshake',
  '\u{1F4C8}': 'chart',
  '\u{1F4B5}': 'banknote',
  '\u{1F4B0}': 'coins',
  '\u{1F437}': 'piggy',
  '\u{1F45B}': 'wallet',
  '\u{1F4E6}': 'package',
  '\u{1F4CC}': 'tag',
};

/** Last resort: guess from the category name so nothing renders as a blank tag. */
const NAME_HINTS: [RegExp, string][] = [
  [/food|dining|restaurant|meal/i, 'utensils'],
  [/grocer|market|supermarket/i, 'cart'],
  [/coffee|cafe/i, 'coffee'],
  [/shop|retail|cloth|apparel/i, 'bag'],
  [/hous|rent|mortgage|home/i, 'home'],
  [/utilit|electric|water|power/i, 'lightbulb'],
  [/internet|wifi|broadband/i, 'wifi'],
  [/phone|mobile|cell/i, 'phone'],
  [/transport|commut|taxi|train|bus/i, 'bus'],
  [/car|vehicle|auto/i, 'car'],
  [/fuel|petrol|gasoline/i, 'fuel'],
  [/travel|flight|vacation|holiday|trip/i, 'plane'],
  [/entertain|movie|cinema|stream/i, 'film'],
  [/music/i, 'music'],
  [/game|gaming/i, 'game'],
  [/health|medical|doctor|dental|pharmac/i, 'stethoscope'],
  [/gym|fitness|sport/i, 'dumbbell'],
  [/personal care|salon|barber|beauty/i, 'scissors'],
  [/educat|school|tuition|course|book/i, 'education'],
  [/child|kid|baby|daycare/i, 'baby'],
  [/pet|dog|cat|vet/i, 'pet'],
  [/gift|present/i, 'gift'],
  [/donat|charity/i, 'heart'],
  [/insur/i, 'umbrella'],
  [/repair|maintenance/i, 'wrench'],
  [/subscription|membership/i, 'package'],
  [/bill|fee|tax|charge/i, 'receipt'],
  [/salary|wage|payroll|paycheck/i, 'briefcase'],
  [/freelance|contract|consult/i, 'laptop'],
  [/business|client/i, 'handshake'],
  [/invest|stock|dividend|crypto/i, 'chart'],
  [/interest/i, 'percent'],
  [/saving/i, 'piggy'],
  [/bank|transfer|loan/i, 'bank'],
  [/cash|income|bonus|refund/i, 'banknote'],
];

function aliasFor(icon: string): string | undefined {
  // Strip variation selectors so both the plain and emoji-presentation forms hit.
  const bare = icon.replace(/[︎️]/g, '');
  return EMOJI_ALIASES[icon] ?? EMOJI_ALIASES[bare];
}

function hintFor(name: string): string | undefined {
  return NAME_HINTS.find(([pattern]) => pattern.test(name))?.[1];
}

/**
 * Resolves whatever is stored on a category (icon key, legacy emoji, or
 * nothing) into a concrete icon.
 */
export function resolveCategoryIcon(icon?: string | null, name?: string | null): LucideIcon {
  if (icon) {
    const direct = BY_KEY.get(icon);
    if (direct) return direct.Icon;

    const aliased = aliasFor(icon);
    if (aliased) return BY_KEY.get(aliased)!.Icon;
  }

  if (name) {
    const hint = hintFor(name);
    if (hint) return BY_KEY.get(hint)!.Icon;
  }

  return Tag;
}

/** The icon key a category should be saved with, normalising legacy values. */
export function normalizeIconKey(icon?: string | null, name?: string | null): string {
  if (icon && BY_KEY.has(icon)) return icon;
  if (icon) {
    const aliased = aliasFor(icon);
    if (aliased) return aliased;
  }
  if (name) {
    const hint = hintFor(name);
    if (hint) return hint;
  }
  return 'tag';
}
