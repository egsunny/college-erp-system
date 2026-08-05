import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Download,
  DollarSign,
  ShieldCheck,
  Receipt,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const FeesView: React.FC = () => {
  const { student, feeItems, payFeeItem } = useAuth();
  const [payingFeeId, setPayingFeeId] = useState<string | null>(null);

  const handlePayNow = (id: string) => {
    setPayingFeeId(id);
    setTimeout(() => {
      payFeeItem(id);
      setPayingFeeId(null);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }, 1200);
  };

  const pendingTotal = feeItems
    .filter((f) => f.status === 'Pending')
    .reduce((acc, f) => acc + f.amount, 0);

  const paidTotal = feeItems
    .filter((f) => f.status === 'Paid')
    .reduce((acc, f) => acc + f.amount, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-7 h-7 text-violet-600" />
            Fee Status & Payment Portal
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            College fee breakdown, online payment receipts, and semester dues
          </p>
        </div>

        <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>Cleared for Examination Hall Ticket</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Dues Paid
          </span>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            ₹{paidTotal.toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
            4 Payments Cleared
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Pending Dues
          </span>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-2">
            ₹{pendingTotal.toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            {pendingTotal === 0 ? 'No pending dues' : 'Optional pre-registration fee'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Overall Fee Status
          </span>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
            {student.feeStatus}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            4th Semester Fully Paid
          </p>
        </div>
      </div>

      {/* Fee Items Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Receipt className="w-5 h-5 text-violet-600" />
          Academic Fee Records & Receipts
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Fee Head / Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Paid Date</th>
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {feeItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono font-bold text-slate-900 dark:text-white">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-4 text-slate-500 font-mono">{item.dueDate}</td>
                  <td className="py-4 px-4 text-slate-500 font-mono">
                    {item.paidDate || '-'}
                  </td>
                  <td className="py-4 px-4 font-mono text-[11px] text-blue-600 dark:text-blue-400">
                    {item.transactionId || '-'}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {item.status === 'Paid' ? (
                      <button
                        onClick={() => alert(`Downloading Fee Receipt for ${item.title}`)}
                        className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg font-bold text-[11px] transition inline-flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" />
                        <span>Receipt</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePayNow(item.id)}
                        disabled={payingFeeId === item.id}
                        className="px-4 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-bold text-xs shadow-md shadow-violet-600/30 transition inline-flex items-center gap-1.5"
                      >
                        {payingFeeId === item.id ? (
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                          <>
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Pay Online</span>
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
