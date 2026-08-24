import {
  ArrowLeftRight,
  LayoutDashboard,
  Repeat,
  Tags,
  Target,
  Upload,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export interface NavGroup {
  /** Optional heading. The first group is unlabelled — it is the default view. */
  title?: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
      { href: '/budgets', label: 'Budgets', icon: Target },
    ],
  },
  {
    title: 'Manage',
    items: [
      { href: '/recurring', label: 'Recurring', icon: Repeat },
      { href: '/categories', label: 'Categories', icon: Tags },
      { href: '/import', label: 'Import', icon: Upload },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
