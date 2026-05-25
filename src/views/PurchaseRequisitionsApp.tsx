import React, { useState } from 'react';
import { useERPStore, PurchaseRequisition } from '../store/erpStore';
import { 
  ClipboardList, 
  Plus, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Layers, 
  Info, 
  Eye, 
  ChevronDown,
  DollarSign
} from 'lucide-react';

export const PurchaseRequisitionsApp = () => {
  const purchaseRequisitions = useERPStore((state) => state.purchaseRequisitions) || [];
  const addPurchaseRequisition = useERPStore((state) => state.addPurchaseRequisition);
  const updatePurchaseRequisition = useERPStore((state) => state.updatePurchaseRequisition);
  const deletePurchaseRequisition = useERPStore((state) => state.deletePurchaseRequisition);
  const currentUser = useERPStore((state) => state.currentUser);

  // States
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [employeeName, setEmployeeName] = useState(currentUser?.name || '');
  const [department, setDepartment] = useState('إدارة المشاريع');
  const [notes, setNotes] = useState('');
  
  // Custom Dynamic Requisitions Lines
  const [itemsList, setItemsList] = useState<{ itemName: string; quantity: number; estimatedPrice: number }[]>([
    { itemName: '', quantity: 1, estimatedPrice: 0 }
  ]);

  const [selectedRequest, setSelectedRequest] = useState<PurchaseRequisition | null>(null);

  // Sub calculations
  const totalRequisitionValue = itemsList.reduce((sum, item) => sum + (item.quantity * item.estimatedPrice || 0), 0);

  const handleAddItemLine = () => {
    setItemsList([...itemsList, { itemName: '', quantity: 1, estimatedPrice: 0 }]);
  };

  const handleRemoveItemLine = (idx: number) => {
    if (itemsList.length <= 1) return;
    setItemsList(itemsList.filter((_, i) => i !== idx));
  };

  const handleItemLineChange = (idx: number, field: keyof typeof itemsList[0], value: any) => {
    const updated = [...itemsList];
    if (field === 'itemName') {
      updated[idx].itemName = value;
    } else {
      updated[idx][field] = Number(value) || 0;
    }
    setItemsList(updated);
  };

  const handleSubmitRequisition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeName || itemsList.some(i => !i.itemName || i.quantity <= 0)) {
      alert('الرجاء كتابة اسم مقدم الطلب والتفاصيل الكاملة لأسطر مواد الشراء!');
      return;
    }

    const prNumber = `PRQ-${Math.floor(Math.random() * 9000) + 1000}`;
    const newPR: PurchaseRequisition = {
      id: 'pr-' + Math.random().toString(36).substring(2, 9),
      number: prNumber,
      date: new Date().toISOString().split('T')[0],
      employeeName,
      department,
      items: itemsList.map((itm, i) => ({
        id: `pr-detail-itm-${i}-${Date.now()}`,
        itemName: itm.itemName,
        quantity: itm.quantity,
        estimatedPrice: itm.estimatedPrice
      })),
      total: totalRequisitionValue,
      status: 'pending',
      notes
    };

    addPurchaseRequisition(newPR);
    alert(`تم رفع طلب الشراء الإداري بنجاح بالرقم: ${prNumber}`);
    
    // Reset Form
    setEmployeeName(currentUser?.name || '');
    setNotes('');
    setItemsList([{ itemName: '', quantity: 1, estimatedPrice: 0 }]);
    setShowCreateForm(false);
  };

  const handleUpdateStatus = (id: string, status: 'approved' | 'rejected') => {
    updatePurchaseRequisition(id, {
      status,
      approvedBy: currentUser?.name || 'مدير الحسابات'
    });
    alert(`تم فرز وتعديل حالة المعتمد على سند الطلب الإداري إلى: ${status === 'approved' ? 'معتمد ✓' : 'مرفوض ✕'}`);
    if (selectedRequest?.id === id) {
      setSelectedRequest(prev => prev ? { ...prev, status, approvedBy: currentUser?.name || 'مدير الحسابات' } : null);
    }
  };

  return (
    <div className="p-4 h-full flex flex-col bg-slate-50 overflow-hidden" id="procurement-and-prq-panel">
      
      {/* Module Title Section */}
      <div className="flex flex-col sm:flex-row items-col sm:items-center justify-between gap-4 mb-4 border-b border-slate-205 pb-3 bg-white p-4 rounded shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-teal-600 text-white flex items-center justify-center">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">📋 نظام طلبات الشراء والاعتمادات الإدارية والمالية</h2>
            <p className="text-[11px] text-slate-400">إطلاق دورة طلب المستلزمات والمصاريف الإدارية أو قطع محطات الطاقة للمراجعة وصنع القرارات</p>
          </div>
        </div>

        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-1.5 self-stretch sm:self-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          {showCreateForm ? 'الرجوع للملفات' : 'رفع طلب شراء من قسم مالي/تشغيلي'}
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden">
        
        {/* Requisitions List Table */}
        <div className="lg:col-span-2 flex flex-col overflow-hidden bg-white border border-slate-200 rounded shadow-sm">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center text-xs font-bold text-slate-700">
            <span>🗂️ سجّلات طلبات الشراء الإدارية المعروضة</span>
            <span className="bg-slate-200 text-slate-600 px-2.5 py-0.5 rounded font-mono font-bold text-[10px]">
              {purchaseRequisitions.length} طلب مستندي
            </span>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold sticky top-0">
                  <th className="px-3 py-2 border-l border-slate-200">الطلب وتاريخه</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-right">صاحب ومصدر الطلب</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-center">المواد المطلوبة</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-left">التكلفة الإجمالية التقديرية</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-center">الاعتماد</th>
                  <th className="px-3 py-2 text-center w-24">الخيارات</th>
                </tr>
              </thead>
              <tbody>
                {purchaseRequisitions.map((pr) => (
                  <tr key={pr.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="px-3 py-3 border-l border-slate-100">
                      <div className="font-bold text-slate-800 font-mono text-blue-700">{pr.number}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{pr.date}</div>
                    </td>
                    <td className="px-3 py-3 border-l border-slate-100 text-slate-700">
                      <div className="font-bold">{pr.employeeName}</div>
                      <div className="text-[10px] text-slate-400">{pr.department}</div>
                    </td>
                    <td className="px-3 py-3 border-l border-slate-100 text-center font-bold text-indigo-700">
                      {pr.items.length} أصناف
                    </td>
                    <td className="px-3 py-3 border-l border-slate-100 font-mono font-bold text-slate-900 text-left">
                      {pr.total.toLocaleString()} ريال
                    </td>
                    <td className="px-3 py-3 border-l border-slate-100 text-center">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                        pr.status === 'approved' 
                          ? 'bg-green-100 text-green-700' 
                          : pr.status === 'rejected' 
                          ? 'bg-rose-100 text-rose-700' 
                          : 'bg-yellow-100 text-yellow-700 animate-pulse'
                      }`}>
                        {pr.status === 'approved' ? 'معتمد' : pr.status === 'rejected' ? 'مرفوض' : 'في الانتظار'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center flex justify-center gap-1">
                      <button
                        onClick={() => setSelectedRequest(pr)}
                        className="bg-indigo-50 text-indigo-700 p-1.5 rounded hover:bg-indigo-100"
                        title="تفاصيل السند"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deletePurchaseRequisition(pr.id)}
                        className="bg-red-50 text-red-600 p-1.5 rounded hover:bg-red-100"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {purchaseRequisitions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center text-slate-400 italic">
                      لا يوجد طلبات شراء مقدمة للفترة المعروضة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Requisition Form OR Selected Requisition Details */}
        <div className="flex flex-col overflow-hidden gap-4">
          
          {showCreateForm ? (
            <form onSubmit={handleSubmitRequisition} className="bg-white p-4 border border-teal-200 rounded-lg shadow-sm space-y-3 flex-1 flex flex-col overflow-hidden">
              <h3 className="font-bold text-xs text-teal-900 border-b border-teal-100 pb-2 flex items-center gap-1.5 shrink-0">
                <ClipboardList className="w-4 h-4 text-teal-600" />
                تحرير طلب مستلزمات / شراء جديد
              </h3>

              <div className="space-y-2 flex-1 overflow-auto pr-1">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-0.5 col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 block">مرسل وصاحب الطلب *</label>
                    <input
                      type="text"
                      required
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs outline-none"
                      value={employeeName}
                      onChange={(e) => setEmployeeName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-0.5 col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 block">الإدارة أو الورشة التشغيلية</label>
                    <input
                      type="text"
                      className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs outline-none"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-2 shrink-0">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold text-slate-700">قائمة السلع والكميات التفصيلية</span>
                    <button
                      type="button"
                      onClick={handleAddItemLine}
                      className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-bold"
                    >
                      + سطر إضافي
                    </button>
                  </div>

                  <div className="space-y-2">
                    {itemsList.map((itm, index) => (
                      <div key={index} className="bg-slate-50 p-2 rounded border border-slate-200 relative space-y-1.5 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-500 text-[9px]">مادة #{index + 1}</span>
                          {itemsList.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveItemLine(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="space-y-1">
                          <input
                            type="text"
                            required
                            placeholder="اسم السلعة/الخدمة المطلوبة مجهرياً"
                            className="w-full border border-slate-300 bg-white rounded px-2 py-1 text-xs outline-none"
                            value={itm.itemName}
                            onChange={(e) => handleItemLineChange(index, 'itemName', e.target.value)}
                          />

                          <div className="grid grid-cols-2 gap-1.5">
                            <div>
                              <label className="text-[9px] text-slate-400 font-bold block">الكمية</label>
                              <input
                                type="number"
                                required
                                min={1}
                                className="w-full border border-slate-300 bg-white rounded p-1 text-xs font-mono font-bold text-center"
                                value={itm.quantity}
                                onChange={(e) => handleItemLineChange(index, 'quantity', e.target.value)}
                              />
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-400 font-bold block">متوسط السعر التقريبي</label>
                              <input
                                type="number"
                                required
                                min={0}
                                className="w-full border border-slate-300 bg-white rounded p-1 text-xs font-mono font-bold text-center text-teal-700"
                                value={itm.estimatedPrice || ''}
                                onChange={(e) => handleItemLineChange(index, 'estimatedPrice', e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-slate-500 block">شرح تفصيلي أو الغرض من المشتريات</label>
                  <textarea
                    rows={2}
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs outline-none"
                    placeholder="بيان الفوائد..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>

              {/* Total Summary bottom panel */}
              <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded shrink-0 flex justify-between items-center text-xs">
                <span className="font-bold text-emerald-800">التكلفة التقديرية الإجمالية:</span>
                <span className="font-mono font-bold text-emerald-950 text-sm">
                  {totalRequisitionValue.toLocaleString()} YER
                </span>
              </div>

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded text-xs font-bold transition-all shrink-0"
              >
                💾 إطلاق وإرسال المستند للاعتمادات
              </button>
            </form>
          ) : selectedRequest ? (
            <div className="bg-white p-4 border border-slate-250 rounded-lg shadow-sm space-y-4 flex-1 flex flex-col overflow-hidden animate-slideIn">
              <div className="flex justify-between items-center border-b border-slate-150 pb-2 shrink-0">
                <h3 className="font-bold text-xs text-indigo-900 flex items-center gap-1">
                  <ClipboardList className="w-4 h-4 text-violet-600" />
                  تفاصيل السند الإداري: {selectedRequest.number}
                </h3>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold text-xs"
                >
                  إغلاق الخيارات ✕
                </button>
              </div>

              <div className="space-y-3 flex-1 overflow-auto text-xs pr-1">
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2 rounded border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">الموظف المسؤول:</span>
                    <span className="font-bold text-slate-800">{selectedRequest.employeeName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">القسم/الإدارة:</span>
                    <span className="font-bold text-slate-800">{selectedRequest.department}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">تاريخ الطلب:</span>
                    <span className="font-mono font-bold text-slate-800">{selectedRequest.date}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">حالة الاعتماد المالي:</span>
                    <span className="font-bold text-amber-700">{selectedRequest.status === 'pending' ? 'بانتظار الموافقة' : selectedRequest.status === 'approved' ? 'معتمد ✓' : 'مرفوض ✕'}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-400 font-bold block">ملاحظات الطلب العام:</span>
                  <p className="bg-slate-50 p-2 rounded border border-slate-100 leading-relaxed text-slate-600">
                    {selectedRequest.notes || 'لا يوجد تبرير مدون'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] text-slate-505 font-bold block">سرد السلع المطلوب اعتماد توريدها:</span>
                  <div className="space-y-1">
                    {selectedRequest.items.map((item, i) => (
                      <div key={item.id} className="p-2 bg-indigo-50/40 border border-slate-100 rounded flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-700 block text-[11px]">{item.itemName}</span>
                          <span className="text-[10px] font-mono text-slate-400 mt-0.5">الكمية: {item.quantity} وحدة</span>
                        </div>
                        <span className="font-mono font-bold text-slate-800 text-[11px]">
                          {(item.quantity * item.estimatedPrice).toLocaleString()} ريال
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-slate-100 p-3 rounded shrink-0 flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700">القيمة التقديرية التراكمية:</span>
                <span className="text-sm font-black font-mono text-indigo-900">{selectedRequest.total.toLocaleString()} ريال</span>
              </div>

              {selectedRequest.status === 'pending' ? (
                <div className="grid grid-cols-2 gap-2 mt-2 shrink-0">
                  <button
                    onClick={() => handleUpdateStatus(selectedRequest.id, 'approved')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 rounded text-xs"
                  >
                    🟢 اعتماد وصرف المستند
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedRequest.id, 'rejected')}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 rounded text-xs"
                  >
                    🔴 رفض وإغلاق الطلب
                  </button>
                </div>
              ) : (
                <div className="p-2.5 bg-yellow-50 border border-yellow-200 text-yellow-800 text-center text-xs rounded font-bold shrink-0">
                  تم التدقيق المكتمل بواسطة: {selectedRequest.approvedBy || 'المشرف المالي'} ✓
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 border border-slate-200 rounded-lg bg-white shadow-sm flex flex-col items-center justify-center p-6 text-center text-slate-400 italic">
              <ClipboardList className="w-12 h-12 text-slate-300 mb-2" />
              قم باختيار عينة طلب شراء من الجدول على اليسار لمعالجة وفحص بنود السلع وإجراء الاعتماد الإداري أو الصد لعملية التوريد والإنفاق المالي.
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
