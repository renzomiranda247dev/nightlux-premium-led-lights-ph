export const bulbTypes = ['H4', 'H11', '9005', '9006', 'H1', 'H7'] as const;
export type Socket = typeof bulbTypes[number];
type Product = {
  id: string;
  name: string;
  tier: string;
  color: 'White';
  lumensPair: number;
  wattsPair: number;
  prices: Record<Socket, number>;
};

export const products: readonly Product[] = [
  { id: 's3', name: 'NIGHTLUX S3', tier: 'Entry tier', color: 'White', lumensPair: 18000, wattsPair: 100, prices: { H4: 1400, H11: 1300, '9005': 1300, '9006': 1300, H1: 1300, H7: 1300 } },
  { id: 's2', name: 'NIGHTLUX S2', tier: 'Mid-tier', color: 'White', lumensPair: 20000, wattsPair: 110, prices: { H4: 1500, H11: 1400, '9005': 1400, '9006': 1400, H1: 1400, H7: 1400 } },
  { id: 's1', name: 'NIGHTLUX S1', tier: 'Highest listed output', color: 'White', lumensPair: 30000, wattsPair: 130, prices: { H4: 1900, H11: 1800, '9005': 1800, '9006': 1800, H1: 1800, H7: 1800 } },
];

const currency = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });
export const peso = (price: number) => currency.format(price);

export function inquiryMessage(product: Product, socket: Socket) {
  return `Hi Nightlux! I'm interested in ${product.name}, ${socket} (${peso(product.prices[socket])}). Is it available and compatible with my vehicle?`;
}
