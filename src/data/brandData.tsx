import React from 'react';
import { ShoppingCart, Sparkles, Shirt, Store, Wallet, ShoppingBag, Fuel, PlusSquare } from 'lucide-react';

export interface BrandInfo {
  name: string;
  path: string;
  icon: React.ReactNode;
  chargePercentage: number; // Stored as a decimal (e.g., 0.10 for 10%)
  oldChargePercentage?: number; // New: Previous charge for display
  prefix: string; // Two-letter prefix for submission IDs
}

export const allBrands: BrandInfo[] = [
  { name: "Ajio", path: "/brand/ajio", icon: <Shirt size={16} />, chargePercentage: 0.25, oldChargePercentage: 0.30, prefix: "AJ" },
  { name: "Amazon Pay", path: "/brand/amazon-pay", icon: <Wallet size={16} />, chargePercentage: 0.08, oldChargePercentage: 0.10, prefix: "AP" },
  { name: "Amazon Shopping", path: "/brand/amazon-shopping", icon: <ShoppingBag size={16} />, chargePercentage: 0.10, oldChargePercentage: 0.12, prefix: "AS" },
  { name: "Apollo Pharmacy", path: "/brand/apollo-pharmacy", icon: <PlusSquare size={16} />, chargePercentage: 0.35, oldChargePercentage: 0.40, prefix: "APO" },
  { name: "BPCL", path: "/brand/bpcl", icon: <Fuel size={16} />, chargePercentage: 0.25, oldChargePercentage: 0.30, prefix: "BP" },
  { name: "Flipkart", path: "/brand/flipkart", icon: <ShoppingCart size={16} />, chargePercentage: 0.12, oldChargePercentage: 0.10, prefix: "FK" },
  { name: "HP Petro Paycode", path: "/brand/hp-petro", icon: <Fuel size={16} />, chargePercentage: 0.25, oldChargePercentage: 0.30, prefix: "HP" },
  { name: "JioMart", path: "/brand/jiomart", icon: <Store size={16} />, chargePercentage: 0.18, oldChargePercentage: 0.20, prefix: "JM" },
  { name: "Myntra", path: "/brand/myntra", icon: <Shirt size={16} />, chargePercentage: 0.25, oldChargePercentage: 0.30, prefix: "MN" },
  { name: "Nykaa", path: "/brand/nykaa", icon: <Sparkles size={16} />, chargePercentage: 0.30, oldChargePercentage: 0.35, prefix: "NY" },
];

// Export brandIcons for AnimatedSlogan
export const brandIcons: { [key: string]: React.ReactNode } = {
  "Ajio": <Shirt size={16} />,
  "Amazon Pay": <Wallet size={16} />,
  "Amazon Shopping": <ShoppingBag size={16} />,
  "Apollo Pharmacy": <PlusSquare size={16} />,
  "BPCL": <Fuel size={16} />,
  "Flipkart": <ShoppingCart size={16} />,
  "HP Petro Paycode": <Fuel size={16} />,
  "JioMart": <Store size={16} />,
  "Myntra": <Shirt size={16} />,
  "Nykaa": <Sparkles size={16} />,
};