import React, { useState } from 'react';
import { useERPStore, FixedAsset } from '../store/erpStore';
import { 
  Layers, 
  Plus, 
  Trash2, 
  TrendingDown, 
  ShieldAlert, 
  Info, 
  CheckCircle, 
  FileText, 
  Sparkles,
  DollarSign,
  Briefcase
} from 'lucide-react';

export const FixedAssetsApp = () => {
  const fixedAssets = useERPStore((state) => state.fixedAssets) || [];
  const addFixedAsset = useERPStore((state) => state.addFixedAsset);
  const deleteFixedAsset = useERPStore((state) => state.deleteFixedAsset);
  const runDepreciation = useERPStore((state) => state.runDepreciation);
  const accounts = useERPStore((state) => state.accounts) || [];
  const costCenters = useERPStore((state) => state.costCenters) || [];

  // Add Asset States
  const [showAddForm, setShowAddForm] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [cost, setCost] = useState<number>(0);
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [depreciationRate, setDepreciationRate] = useState<number>(10);
  const [depreciationAccount, setDepreciationAccount] = useState('512'); // Standard default in store
  const [accumulatedAccount, setAccumulatedAccount] = useState('122');   // Standard default in store
  const [costCenterId, setCostCenterId] = useState('');

  // Run Manual Depreciation States
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [depAmount, setDepAmount] = useState<number>(0);
  const [depNotes, setDepNotes] = useState('');

  // Calculations
  const totalOriginalCost = fixedAssets.reduce((sum, fa) => sum + fa.cost, 0);
  const totalAccumulatedDep = fixedAssets.reduce((sum, fa) => sum + fa.accumulatedDepreciation, 0);
  const totalNetValue = fixedAssets.reduce((sum, fa) => sum + fa.netBookValue, 0);

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !name || cost <= 0) {
      alert('الرجاء تعبئة الاسم والرمز والتكلفة المبدئية للأصل المحتسب!');
      return;
    }

    const newAsset: FixedAsset = {
      id: 'fa-' + Math.random().toString(36).substring(2, 9),
      code,
      name,
      cost,
      purchaseDate,
      depreciationRate,
      accumulatedDepreciation: 0,
      netBookValue: cost,
      depreciationAccount,
      accumulatedAccount,
      costCenterId: costCenterId || undefined
    };

    addFixedAsset(newAsset);
    alert(`تم تسجيل وإدراج الأصل الثابت: ${name} بنجاح في الدفاتر!`);
    
    // Reset Form
    setCode('');
    setName('');
    setCost(0);
    setDepreciationRate(10);
    setCostCenterId('');
    setShowAddForm(false);
  };

  const handleRunDepreciationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId || depAmount <= 0) {
      alert('الرجاء تحديد أصل طاقة/أصل ثابت وإدخال مبلغ إهلاك سليم أكبر من الصفر!');
      return;
    }

    const matchedAsset = fixedAssets.find(fa => fa.id === selectedAssetId);
    if (!matchedAsset) return;

    if (depAmount > matchedAsset.netBookValue) {
      alert(`انتبه! مبلغ الإهلاك المدخل (${depAmount.toLocaleString()} ريال) أكبر من القيمة الدفترية المتبقية للأصل (${matchedAsset.netBookValue.toLocaleString()} ريال)`);
      return;
    }

    const notes = depNotes || `إهلاك دوري تلقائي للأصل ${matchedAsset.name} بنسبة ${matchedAsset.depreciationRate}%`;
    runDepreciation(selectedAssetId, depAmount, notes);

    alert(`تم فوراً احتساب وتوليد قيد إهلاك متزن محاسبياً للأصل الموصوف بالرصيد المقتطع!`);
    
    // Reset inputs
    setDepAmount(0);
    setDepNotes('');
    setSelectedAssetId('');
  };

  const handleSuggestAmount = (assetId: string) => {
    const asset = fixedAssets.find(fa => fa.id === assetId);
    if (asset) {
      // Suggest depreciation = (cost * rate) / 100 / 12 (monthly suggestive sum) or yearly.
      const suggested = Math.round((asset.cost * asset.depreciationRate) / 100);
      setDepAmount(suggested);
      setDepNotes(`الإهلاك الدوري السنوي المبرر للأصل ${asset.name} بنسبة ${asset.depreciationRate}%`);
    }
  };

  return (
    <div className="p-4 h-full flex flex-col bg-slate-50 overflow-hidden" id="fixed-assets-dashboard">
      
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 border-b border-slate-250 pb-3 bg-white p-4 rounded shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-indigo-600 text-white flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">⚙️ نظام إدارة وحساب إهلاك الأصول الثابتة</h2>
            <p className="text-[11px] text-slate-400">تسجيل الأصول الثابتة وحساب الإهلاك التلقائي المتسق مع مجمع الإهلاك والميزانية العمومية</p>
          </div>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-1.5 self-stretch sm:self-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'إلغاء النافذة' : 'إدراج وتسجيل أصل ثابت جديد'}
        </button>
      </div>

      {/* Numerical Analysis Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 font-mono">
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
          <span className="text-[10px] text-slate-400 font-bold block mb-1">إجمالي تكلفة الشراء التأسيسية للأصول</span>
          <span className="text-lg font-bold text-slate-800">{totalOriginalCost.toLocaleString()} YER</span>
        </div>
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm">
          <span className="text-[10px] text-amber-500 font-bold block mb-1">إجمالي الإهلاك المتراكم المقيد مسبقاً (-)</span>
          <span className="text-lg font-bold text-amber-600">{totalAccumulatedDep.toLocaleString()} YER</span>
        </div>
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-sm bg-gradient-to-l from-indigo-50/50">
          <span className="text-[10px] text-indigo-700 font-bold block mb-1">القيمة الدفترية الجارية الحالية (Net Value)</span>
          <span className="text-lg font-bold text-indigo-900">{totalNetValue.toLocaleString()} YER</span>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden">
        
        {/* Core Left/Main Columns depending on form open state */}
        <div className="lg:col-span-2 flex flex-col overflow-hidden bg-white border border-slate-200 rounded shadow-sm">
          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center text-xs font-bold text-slate-700">
            <span>📋 كشف الأصول الثابتة والتشغيلية المسجلة بالشركة</span>
            <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-mono font-bold text-[10px]">
              {fixedAssets.length} أصول
            </span>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 sticky top-0 font-bold">
                  <th className="px-3 py-2 border-l border-slate-200">الرمز والمسمى للأصل</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-center">تاريخ الشراء</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-center">معدل الإهلاك</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-right">التكلفة الأساسية</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-right">مجمع الإهلاك</th>
                  <th className="px-3 py-2 border-l border-slate-200 text-right text-indigo-900 bg-slate-50">القيمة الدفترية</th>
                  <th className="px-3 py-2 text-center w-12">استبعاد</th>
                </tr>
              </thead>
              <tbody>
                {fixedAssets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-400 italic">
                      لا يوجد أصول ثابتة مسجلة في هذا الحساب حالياً
                    </td>
                  </tr>
                ) : (
                  fixedAssets.map((fa) => {
                    const cc = costCenters.find((c) => c.id === fa.costCenterId);
                    return (
                      <tr key={fa.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                        <td className="px-3 py-3 border-l border-slate-100">
                          <div className="font-bold text-slate-800">{fa.name}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            كود: {fa.code} {cc ? `| مركز: ${cc.name}` : ''}
                          </div>
                        </td>
                        <td className="px-3 py-3 border-l border-slate-100 text-center font-mono text-slate-500">{fa.purchaseDate}</td>
                        <td className="px-3 py-3 border-l border-slate-100 text-center text-amber-600 font-bold">
                          %{fa.depreciationRate} سنوي
                        </td>
                        <td className="px-3 py-3 border-l border-slate-100 font-mono text-slate-800 font-bold text-left">
                          {fa.cost.toLocaleString()}
                        </td>
                        <td className="px-3 py-3 border-l border-slate-100 font-mono text-amber-600 font-bold text-left">
                          {fa.accumulatedDepreciation.toLocaleString()}
                        </td>
                        <td className="px-3 py-3 border-l border-slate-100 font-mono text-indigo-950 font-bold bg-slate-50/50 text-left">
                          {fa.netBookValue.toLocaleString()} YER
                        </td>
                        <td className="px-3 py-3 text-center">
                          <button
                            onClick={() => {
                              if (confirm(`هل أنت متأكد من مسح وإلغاء الأصل الثابت ${fa.name}؟ هذا الإجراء لإزالة البيانات المسجلة فقط.`)) {
                                deleteFixedAsset(fa.id);
                              }
                            }}
                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Action Sidebars: Registration form OR depreciation execution */}
        <div className="space-y-4 overflow-y-auto">
          
          {showAddForm && (
            <form onSubmit={handleCreateAsset} className="bg-white p-4 border border-indigo-200 rounded-lg shadow-sm space-y-3 animate-slideIn">
              <h3 className="font-bold text-xs text-indigo-900 border-b border-indigo-100 pb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                إدراج أصل مادي ثابت جديد للنظام
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-0.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 block">اسم الأصل الثابت *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: لوحة خلايا محاكاة وتدريس 400 وات"
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs outline-none focus:border-indigo-600"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-slate-500 block">رمز/كود الأصل *</label>
                  <input
                    type="text"
                    required
                    placeholder="AST-034"
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs font-mono outline-none"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-slate-500 block">تكلفة الشراء *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="التكلفة بالريال"
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs font-mono outline-none"
                    value={cost || ''}
                    onChange={(e) => setCost(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-slate-500 block">تاريخ الشراء *</label>
                  <input
                    type="date"
                    required
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs font-mono outline-none"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-slate-500 block">نسبة الإهلاك السنوية (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs font-mono outline-none"
                    value={depreciationRate}
                    onChange={(e) => setDepreciationRate(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-0.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 block">مركز التكلفة المرتبط</label>
                  <select
                    className="w-full border border-slate-300 rounded px-2 py-1 text-xs bg-white outline-none"
                    value={costCenterId}
                    onChange={(e) => setCostCenterId(e.target.value)}
                  >
                    <option value="">-- بدون مركز محدد --</option>
                    {costCenters.map(cc => (
                      <option key={cc.id} value={cc.id}>[{cc.code}] - {cc.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-2 flex justify-end gap-2">
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded text-xs font-bold"
                >
                  حفظ وتسجيل الأصل
                </button>
              </div>
            </form>
          )}

          {/* Action: Run depreciation calculator */}
          <form onSubmit={handleRunDepreciationSubmit} className="bg-white p-4 border border-amber-200 rounded-lg shadow-sm space-y-3">
            <h3 className="font-bold text-xs text-amber-900 border-b border-amber-100 pb-2 flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-amber-600 animate-pulse" />
              توزيع واحتساب قيد الاستهلاك الدوري للأصول
            </h3>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 block">حدد الأصل المطلوب إهلاكه دورياً *</label>
              <select
                required
                className="w-full border border-slate-300 rounded p-1.5 text-xs bg-white outline-none font-bold"
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
              >
                <option value="">-- اختر الأصناف ليرشح النظام قيمة إهلاكها --</option>
                {fixedAssets.map((fa) => (
                  <option key={fa.id} value={fa.id} disabled={fa.netBookValue <= 0}>
                    [{fa.code}] - {fa.name} (المتبقي: {fa.netBookValue.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            {selectedAssetId && (
              <div className="bg-amber-50 border border-amber-100 p-2.5 rounded text-[11px] text-amber-900 animate-fadeIn space-y-1.5">
                <span className="font-bold text-[10px] block text-amber-800">توصية المحرك الحسابي التلقائي:</span>
                <p className="leading-relaxed">
                  بموجب نسبة الإهلاك السنوية المقررة لمواصفات هذا الأصل (%
                  {fixedAssets.find(fa => fa.id === selectedAssetId)?.depreciationRate}
                  )، نقترح إهلاكاً سنوياً متزناً بمقدار:
                </p>
                <button
                  type="button"
                  onClick={() => handleSuggestAmount(selectedAssetId)}
                  className="bg-amber-600 text-white font-bold rounded px-2.5 py-1 text-[10px] hover:bg-amber-700 w-full"
                >
                  🪙 جلب وتطبيق الإهلاك المقترح تلقائياً
                </button>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 block">قيمة قسط الإهلاك المستحق حسمه *</label>
              <input
                type="number"
                required
                min={1}
                placeholder="ادخل القيمة بالريال"
                className="w-full border border-slate-300 rounded p-1.5 text-xs font-mono font-bold text-amber-700 outline-none focus:border-amber-600"
                value={depAmount || ''}
                onChange={(e) => setDepAmount(Number(e.target.value))}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 block">شرح وتبرير قيد الإهلاك</label>
              <input
                type="text"
                placeholder="إضافة بيان للتسوية المحاسبية..."
                className="w-full border border-slate-300 rounded p-1.5 text-xs outline-none"
                value={depNotes}
                onChange={(e) => setDepNotes(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={!selectedAssetId || depAmount <= 0}
              className={`w-full py-2 rounded text-xs font-bold transition-all text-center ${
                selectedAssetId && depAmount > 0
                  ? 'bg-amber-600 hover:bg-amber-700 text-white' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              ✍️ ترحيل وتوسيد قيد الاستهلاك المزدوج
            </button>
          </form>

          {/* Quick Info Box */}
          <div className="bg-slate-100 border border-slate-200 p-3.5 rounded text-[11px] text-slate-500 leading-relaxed">
            <h4 className="font-bold text-slate-700 mb-1 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-slate-500" />
              كيف يعمل مُجمع الإهلاك بالنظام؟
            </h4>
            عند ترحيل قسط الإهلاك بقيمة معينة، ستقوم المنصة تلقائياً بتحديث القيمة الدفترية للأصل الثابت وتخفيضها، وتوليد قيد يومية متزن يدوّن فيه الجانب المدين (حساب مصروف إهلاك الأصول 512) مع الجانب الدائن (حساب مجمع الإهلاك 122).
          </div>

        </div>

      </div>

    </div>
  );
};
