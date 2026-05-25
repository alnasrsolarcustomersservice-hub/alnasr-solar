import React from 'react';
import { useERPStore } from '../store/erpStore';
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart, 
  Download, 
  Printer 
} from 'lucide-react';

export const Reports = ({ type }: { type?: string }) => {
  const accounts = useERPStore((state) => state.accounts);
  const vouchers = useERPStore((state) => state.vouchers);
  const invoices = useERPStore((state) => state.invoices);

  const totalReceipts = vouchers.filter(v => v.type === 'RCP').reduce((s, v) => s + v.amount, 0);
  const totalPayments = vouchers.filter(v => v.type === 'PAY').reduce((s, v) => s + v.amount, 0);
  const totalSales = invoices.filter(i => i.type === 'SALES').reduce((s, i) => s + i.total, 0);

  const renderTrialBalance = () => {
    return (
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden mt-8">
        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-700 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-500" />
            ميزان المراجعة (Trial Balance)
          </h3>
        </div>
        <table className="w-full text-sm text-right border-collapse">
          <thead className="bg-[#f0f0f0] text-slate-600 font-bold">
            <tr>
              <th className="px-4 py-2 border-b border-l border-slate-200">كود الحساب</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">اسم الحساب</th>
              <th className="px-4 py-2 border-b border-l border-slate-200 text-center" colSpan={2}>الأرصدة</th>
            </tr>
            <tr className="bg-slate-50">
              <th className="px-4 py-1 border-b border-l border-slate-200"></th>
              <th className="px-4 py-1 border-b border-l border-slate-200"></th>
              <th className="px-4 py-1 border-b border-l border-slate-200 text-center w-32">مدين</th>
              <th className="px-4 py-1 border-b border-slate-200 text-center w-32">دائن</th>
            </tr>
          </thead>
          <tbody>
            {accounts.filter(a => !a.isGroup).map(acc => (
              <tr key={acc.id} className="hover:bg-slate-50">
                <td className="px-4 py-2 border-b border-l border-slate-100 font-mono">{acc.code}</td>
                <td className="px-4 py-2 border-b border-l border-slate-100">{acc.name}</td>
                <td className="px-4 py-2 border-b border-l border-slate-100 text-center font-bold text-blue-600">
                  {acc.type === 'debit' ? acc.balance.toLocaleString() : '-'}
                </td>
                <td className="px-4 py-2 border-b border-slate-100 text-center font-bold text-amber-600">
                  {acc.type === 'credit' ? acc.balance.toLocaleString() : '-'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-800 text-white font-bold">
            <tr>
              <td colSpan={2} className="px-4 py-2 text-left">الإجمالي:</td>
              <td className="px-4 py-2 text-center">
                {accounts.filter(a => !a.isGroup && a.type === 'debit').reduce((s, a) => s + a.balance, 0).toLocaleString()}
              </td>
              <td className="px-4 py-2 text-center">
                {accounts.filter(a => !a.isGroup && a.type === 'credit').reduce((s, a) => s + a.balance, 0).toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    );
  };

  return (
    <div className="p-8 bg-[#f8f9fa] h-full overflow-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">📊 {type === 'user' ? 'تقرير أعمال المستخدمين' : 'تقرير العمليات العام'}</h1>
          <p className="text-slate-500">ملخص شامل للعمليات المالية والمخزنية</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-blue-600 text-white px-4 py-2 rounded font-bold text-sm flex items-center gap-2">
            <Printer className="w-4 h-4" />
            طباعة التقرير
          </button>
          <button className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded font-bold text-sm flex items-center gap-2">
            <Download className="w-4 h-4" />
            تصدير PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">+12%</span>
          </div>
          <p className="text-sm text-slate-500 font-bold mb-1">إجمالي المقبوضات</p>
          <p className="text-2xl font-bold text-slate-800">{totalReceipts.toLocaleString()} ريال</p>
        </div>

        <div className="bg-white p-6 rounded shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
              <TrendingDown className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">-5%</span>
          </div>
          <p className="text-sm text-slate-500 font-bold mb-1">إجمالي المدفوعات</p>
          <p className="text-2xl font-bold text-slate-800">{totalPayments.toLocaleString()} ريال</p>
        </div>

        <div className="bg-white p-6 rounded shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <BarChart3 className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">+18%</span>
          </div>
          <p className="text-sm text-slate-500 font-bold mb-1">إجمالي المبيعات</p>
          <p className="text-2xl font-bold text-slate-800">{totalSales.toLocaleString()} $</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-700 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-500" />
            تفاصيل العمليات الأخيرة
          </h3>
        </div>
        <table className="w-full text-sm text-right">
          <thead className="bg-[#f0f0f0] text-slate-600">
            <tr>
              <th className="px-4 py-3 border-b border-slate-200">النوع</th>
              <th className="px-4 py-3 border-b border-slate-200">الرقم</th>
              <th className="px-4 py-3 border-b border-slate-200">التاريخ</th>
              <th className="px-4 py-3 border-b border-slate-200">المستخدم</th>
              <th className="px-4 py-3 border-b border-slate-200">المبلغ</th>
              <th className="px-4 py-3 border-b border-slate-200">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {vouchers.length === 0 && invoices.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400 italic">لا توجد عمليات مسجلة حالياً</td>
              </tr>
            ) : (
              [...vouchers, ...invoices].map((op: any) => {
                const amount = op.amount || op.total || 0;
                return (
                  <tr key={op.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 border-b border-slate-100">{op.type}</td>
                    <td className="px-4 py-3 border-b border-slate-100 font-bold">{op.number}</td>
                    <td className="px-4 py-3 border-b border-slate-100">{op.date}</td>
                    <td className="px-4 py-3 border-b border-slate-100">مدير النظام</td>
                    <td className="px-4 py-3 border-b border-slate-100 font-bold">{amount.toLocaleString()}</td>
                    <td className="px-4 py-3 border-b border-slate-100">
                      <span className="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded text-[10px] font-bold">مكتمل</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {renderTrialBalance()}
    </div>
  );
};
