/**
 * Shipment costing, shared by the Arrival screen and the server so both show the same price.
 * Whole-number (paisa) arithmetic: money is never a floating point number.
 * Tax, customs and freight are shared between lines by each line's share of the goods value.
 */
export interface CostLine { quantity: number; goods: bigint; marginBp: bigint }
export interface Shipment { tax: bigint; customs: bigint; freight: bigint; extraPerPiece: bigint }

export const VAT_PERCENT = 13n;

/** "1234.5" to 123450 paisa. Returns null for anything that is not a plain amount. */
export function paisa(value: string): bigint | null {
  const m = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(value.trim());
  return m ? BigInt(m[1]!) * 100n + BigInt((m[2] ?? '').padEnd(2, '0')) : null;
}
export const rupees = (p: bigint) => `${p / 100n}.${String(p % 100n).padStart(2, '0')}`;

/** 13% of goods, customs and freight together, rounded to the nearest paisa. */
export const importTax = (goods: bigint, customs: bigint, freight: bigint) =>
  ((goods + customs + freight) * VAT_PERCENT + 50n) / 100n;

const ceil = (a: bigint, b: bigint) => (a + b - 1n) / b;

export function cost(lines: CostLine[], s: Shipment) {
  const goods = lines.reduce((sum, l) => sum + l.goods, 0n);
  const total = goods + s.tax + s.customs + s.freight;
  return {
    goods, total,
    lines: lines.map((l) => {
      const div = goods * BigInt(l.quantity);
      // Exact values are top/div; rounding happens once, at the end of each figure.
      const unit = l.goods * total;
      const full = unit + s.extraPerPiece * div;
      return {
        /** Landed cost of one piece, rupees with four decimals. */
        unitCost: fixed4((unit * 100n + div / 2n) / div),
        fullCost: (full + div / 2n) / div,
        /** Margin is a share of the selling price. Rounded up to a whole rupee, so it is never below target. */
        suggested: ceil(full * 10000n, div * (10000n - l.marginBp) * 100n) * 100n,
      };
    }),
  };
}
const fixed4 = (v: bigint) => `${v / 10000n}.${String(v % 10000n).padStart(4, '0')}`;

/** Share of the selling price left after the full cost, in percent with one decimal. */
export const marginOf = (price: bigint, fullCost: bigint) =>
  price > 0n ? Number(((price - fullCost) * 1000n) / price) / 10 : 0;
