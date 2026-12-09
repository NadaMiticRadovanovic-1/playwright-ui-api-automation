/** "$14.15" -> 14.15 */
export const parsePrice = (text: string) => Number(text.replace(/[^0-9.]/g, ''));

/** 28.3 -> "$28.30", the way the shop shows prices. */
export const formatPrice = (amount: number) => `$${amount.toFixed(2)}`;
