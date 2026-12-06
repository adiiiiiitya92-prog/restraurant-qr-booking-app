import React from 'react';
import { BRAND, BILL } from '../../config/brand';
import { buildBill, maskMobile } from '../../utils/bill';
import { formatCurrency } from '../../utils/formatters';

const money = (n) => formatCurrency(n).replace('₹', '');

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? 'font-extrabold text-sm' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

// 80mm thermal receipt (also prints fine on A4). Only visible when printing.
export function BillPrintSlip({ orders }) {
  const bill = buildBill(orders);
  if (!bill.orders.length) return null;

  const now = new Date();
  const hasGst = Boolean(BILL.gstin);
  const half = bill.taxPercent != null ? bill.taxPercent / 2 : null;
  const halfTax = Math.round((bill.taxAmount / 2) * 100) / 100;
  const billNo = bill.orderNumbers.length === 1 ? bill.orderNumbers[0] : `${bill.orderNumbers[0]} +${bill.orderNumbers.length - 1}`;

  return (
    <div className="print-area hidden print:block text-black bg-white text-xs leading-snug">
      <div className="text-center pb-2 border-b border-dashed border-black">
        <h2 className="text-lg font-bold uppercase tracking-wider">{BRAND.name}</h2>
        {BILL.address && <div>{BILL.address}</div>}
        {BILL.phone && <div>Ph: {BILL.phone}</div>}
        {hasGst && <div>GSTIN: {BILL.gstin}</div>}
        {BILL.fssai && <div>FSSAI: {BILL.fssai}</div>}
        <div className="mt-1 font-extrabold">{hasGst ? 'TAX INVOICE' : 'BILL'}</div>
      </div>

      <div className="py-2 border-b border-dashed border-black space-y-0.5">
        <Row label={`Bill: ${billNo}`} value={`Table: ${bill.tables.join(', ') || '-'}`} />
        <Row
          label={now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          value={now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        />
        {bill.phones.length > 0 && <div>Guest: {bill.phones.map(maskMobile).join(', ')}</div>}
        {bill.orderNumbers.length > 1 && <div className="text-[10px]">Orders: {bill.orderNumbers.join(', ')}</div>}
      </div>

      <table className="w-full my-1">
        <thead>
          <tr className="border-b border-black">
            <th className="text-left py-1">Item</th>
            <th className="text-center py-1 w-8">Qty</th>
            <th className="text-right py-1 w-14">Rate</th>
            <th className="text-right py-1 w-16">Amt</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.map((l, i) => (
            <tr key={i} className="align-top">
              <td className="py-0.5 pr-1">{l.name}</td>
              <td className="py-0.5 text-center">{l.qty}</td>
              <td className="py-0.5 text-right">{money(l.price)}</td>
              <td className="py-0.5 text-right">{money(l.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pt-1 border-t border-dashed border-black space-y-0.5">
        <Row label={`Subtotal (${bill.itemCount} items)`} value={money(bill.subtotal)} />
        {bill.taxAmount > 0 &&
          (hasGst && half != null ? (
            <>
              <Row label={`CGST @ ${half}%`} value={money(halfTax)} />
              <Row label={`SGST @ ${half}%`} value={money(Math.round((bill.taxAmount - halfTax) * 100) / 100)} />
            </>
          ) : (
            <Row label={bill.taxPercent != null ? `Tax @ ${bill.taxPercent}%` : 'Tax'} value={money(bill.taxAmount)} />
          ))}
        {bill.roundOff !== 0 && <Row label="Round off" value={money(bill.roundOff)} />}
      </div>

      <div className="py-1.5 mt-1 border-y-2 border-black">
        <Row label="GRAND TOTAL" value={formatCurrency(bill.grandTotal)} bold />
      </div>

      <div className="pt-2 text-center">
        <div className="font-bold">{BILL.footer}</div>
        <div className="text-[10px]">{BRAND.tagline}</div>
      </div>
    </div>
  );
}
