/**
 * Format price with currency symbol
 */
export const formatPrice = (
  amount: number | string,
  currencyCode: string = 'PKR',
): string => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(numAmount)) {
    return '';
  }

  return `Rs ${numAmount.toLocaleString('en-PK')}`;
};

/**
 * Calculate discount percentage
 */
export const calculateDiscount = (
  price: number,
  compareAtPrice: number,
): number => {
  if (compareAtPrice <= 0 || price >= compareAtPrice) {
    return 0;
  }
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
};

/**
 * Generate unique key for list items
 */
export const generateKey = (prefix: string, id: string | number): string => {
  return `${prefix}_${id}`;
};
