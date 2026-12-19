import {
  Package,
  ShoppingBag,
  Boxes,
  Palette,
  CreditCard,
  Truck,
  Megaphone,
  BarChart3,
  UserPlus,
  LayoutTemplate,
  Sliders,
  Rocket,
} from 'lucide-react';

const ICON_MAP = {
  Package,
  ShoppingBag,
  Boxes,
  Palette,
  CreditCard,
  Truck,
  Megaphone,
  BarChart3,
  UserPlus,
  LayoutTemplate,
  Sliders,
  Rocket,
};

export function FeatureIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Package;
  return <Icon className={className} />;
}
