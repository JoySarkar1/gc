"use client";

import { allBrands } from '@/data/brandData';

// Generates a random alphanumeric string of a given length
const generateRandomAlphanumeric = (length: number): string => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

/**
 * Generates a unique submission ID based on the brand name.
 * Format: [BrandPrefix][8_RandomAlphanumeric]
 * Example: AP4H00H000 for Amazon Pay
 */
export const generateSubmissionId = (brandName: string): string => {
  const brand = allBrands.find(b => b.name === brandName);
  const prefix = brand ? brand.prefix : 'GC'; // Default to 'GC' if brand not found

  // Changed the random part length from 5 to 8 characters (Total ID length 10)
  const randomPart = generateRandomAlphanumeric(8);
  const generatedId = `${prefix}${randomPart}`;
  console.log(`Generated ID for brand ${brandName}: ${generatedId}`);
  return generatedId;
};

/**
 * Generates a stable, pseudo-random user ID based on the phone number.
 * This ID is consistent for the same phone number.
 */
export const generateStableUserId = (phoneNumber: string): string => {
  let hash = 0;
  for (let i = 0; i < phoneNumber.length; i++) {
    const char = phoneNumber.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  // Use a prefix and a short hex representation of the hash
  return `U-${Math.abs(hash).toString(16).substring(0, 6).toUpperCase()}`;
};