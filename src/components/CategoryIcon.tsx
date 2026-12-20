import {
  ShoppingBasket,
  Wifi,
  Zap,
  Droplets,
  Flame,
  Home,
  Receipt,
} from 'lucide-react';
import type { ExpenseCategory } from '../types/expense';

export function CategoryIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: ExpenseCategory;
  className?: string;
}) {
  switch (category) {
    case 'groceries':
      return <ShoppingBasket className={className} />;
    case 'wifi':
      return <Wifi className={className} />;
    case 'electricity':
      return <Zap className={className} />;
    case 'water':
      return <Droplets className={className} />;
    case 'gas':
      return <Flame className={className} />;
    case 'household':
      return <Home className={className} />;
    default:
      return <Receipt className={className} />;
  }
}
