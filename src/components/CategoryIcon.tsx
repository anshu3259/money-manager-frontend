import type { ComponentType } from 'react';
import {
  Wallet,
  ShoppingCart,
  Utensils,
  Car,
  Home,
  Plane,
  Film,
  Heart,
  Gift,
  Briefcase,
  GraduationCap,
  Zap,
  Smartphone,
  Dumbbell,
  Book,
  Coffee,
  Bus,
  Gamepad2,
  TrendingUp,
  PiggyBank,
  CreditCard,
  Receipt,
  Building2,
  Stethoscope,
  Tag,
  type LucideProps,
} from 'lucide-react';

export const categoryIconMap: Record<string, ComponentType<LucideProps>> = {
  Wallet,
  ShoppingCart,
  Utensils,
  Car,
  Home,
  Plane,
  Film,
  Heart,
  Gift,
  Briefcase,
  GraduationCap,
  Zap,
  Smartphone,
  Dumbbell,
  Book,
  Coffee,
  Bus,
  Gamepad2,
  TrendingUp,
  PiggyBank,
  CreditCard,
  Receipt,
  Building2,
  Stethoscope,
  Tag,
};

export function getCategoryIcon(name?: string): ComponentType<LucideProps> {
  if (!name) return Tag;
  return categoryIconMap[name] ?? Tag;
}

export function CategoryIcon({ name, ...props }: { name?: string } & LucideProps) {
  const IconComponent = getCategoryIcon(name);
  return <IconComponent {...props} />;
}
