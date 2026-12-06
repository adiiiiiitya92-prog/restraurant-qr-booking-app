import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BillPrintSlip } from '../components/common/BillPrintSlip';
import { KOTPrintSlip } from '../components/kitchen/KOTPrintSlip';

// One print job at a time: only the slip being printed is in the DOM, so a KOT
// and a bill can never end up on the same paper. The slip is portalled to <body>
// so it prints correctly even when triggered from inside a modal.
export function useReceiptPrinter() {
  const [job, setJob] = useState(null); // { kind: 'bill' | 'kot', orders: [] }

  useEffect(() => {
    if (!job) return undefined;
    // Let React paint the slip, then open the print dialog.
    const t = setTimeout(() => window.print(), 150);
    const done = () => setJob(null);
    window.addEventListener('afterprint', done);
    return () => {
      clearTimeout(t);
      window.removeEventListener('afterprint', done);
    };
  }, [job]);

  const printBill = useCallback((orders) => {
    const list = (Array.isArray(orders) ? orders : [orders]).filter(Boolean);
    if (list.length) setJob({ kind: 'bill', orders: list });
  }, []);

  const printKOT = useCallback((order) => {
    if (order) setJob({ kind: 'kot', orders: [order] });
  }, []);

  const printSlot = job
    ? createPortal(
        job.kind === 'bill' ? <BillPrintSlip orders={job.orders} /> : <KOTPrintSlip order={job.orders[0]} />,
        document.body
      )
    : null;

  return { printBill, printKOT, printSlot };
}
