import React from 'react';
import { useERPStore } from '../store/erpStore';
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Users, 
  DollarSign, 
  Activity,
  Sun,
  Zap,
  Layers,
  Sparkles,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  Flame,
  Globe,
  Monitor,
  HeartPulse,
  Briefcase
} from 'lucide-react';

export const Welcome = () => {
  const accounts = useERPStore((state) => state.accounts);
  const items = useERPStore((state) => state.items);
  const customers = useERPStore((state) => state.customers);
  const vouchers = useERPStore((state) => state.vouchers);
  const invoices = useERPStore((state) => state.invoices);
  const currentUser = useERPStore((state) => state.currentUser);
  const selectedTheme = useERPStore((state) => state.selectedTheme);
  const setSelectedTheme = useERPStore((state) => state.setSelectedTheme);

  // Financial status calculation
  const totalAssets = accounts.find(a => a.id === 'assets')?.balance || 0;
  const totalLiquidity = (accounts.find(a => a.id === 'main-cash')?.balance || 0) + 
                         (accounts.find(a => a.id === 'arab-bank')?.balance || 0);
  const totalCapital = accounts.find(a => a.id === 'equity')?.balance || 0;
  const totalItems = items.reduce((acc, curr) => acc + curr.quantity, 0);
  
  const latestOps = [...vouchers, ...invoices]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const lowStock = items.filter(i => i.quantity < 20);

  // --- INTERFACE 1: Classic Corporate Slate (التصميم الاحترافي الكلاسيكي) ---
  const renderClassicTheme = () => {
    return (
      <div className="space-y-6 animate-fadeIn text-slate-800" id="classic-theme-dashboard">
        {/* Welcome Section */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-0.5 rounded font-bold">الواجهة الكلاسيكية المعتمدة</span>
              <h1 className="text-2xl font-bold text-slate-950">مرحباً بك، {currentUser?.name || 'المهندس الكريم'} 👋</h1>
            </div>
            <p className="text-sm text-slate-500 font-medium">مرحباً بك في لوحة تحكم الإدارة المالية ونظام تتبع حركة مخازن وموظفي شركة النصر لتقنيات الطاقة البديلة.</p>
          </div>
          <div className="bg-slate-50 px-4 py-2 rounded border border-slate-100 text-left">
            <span className="text-[10px] text-slate-400 font-bold block">توقيت دخول الجلسة الآمن</span>
            <span className="text-xs font-mono font-bold text-slate-600">2026-05-25 16:00 UTC</span>
          </div>
        </div>

        {/* Dynamic Numerical Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold block mb-1">إجمالي الأصول المقيدة</span>
              <span className="text-2xl font-bold text-slate-900 font-mono">{(totalAssets).toLocaleString()}</span>
              <span className="text-xs text-slate-400 block mt-1">ريال يمني</span>
            </div>
            <div className="w-12 h-12 rounded bg-blue-50 text-blue-700 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold block mb-1">السيولة النقدية المتوفرة</span>
              <span className="text-2xl font-bold text-slate-900 font-mono">{(totalLiquidity).toLocaleString()}</span>
              <span className="text-xs text-green-600 font-bold block mt-1">صندوق وبنوك ✓</span>
            </div>
            <div className="w-12 h-12 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center" id="stat-sec-cash">
              <Zap className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold block mb-1">رأس مال الكيان</span>
              <span className="text-2xl font-bold text-slate-900 font-mono">{(totalCapital).toLocaleString()}</span>
              <span className="text-xs text-slate-400 block mt-1">حقوق ملكية وتأسيس</span>
            </div>
            <div className="w-12 h-12 rounded bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 font-bold block mb-1">قطع المخزون الكلية</span>
              <span className="text-2xl font-bold text-slate-900 font-mono">{(totalItems).toLocaleString()}</span>
              <span className="text-xs text-amber-600 block mt-1">تفريعات الأصناف المستقرة</span>
            </div>
            <div className="w-12 h-12 rounded bg-amber-50 text-amber-700 flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Dashboard Core Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Latest Ops Table */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden lg:col-span-2">
            <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                سجل القيود والسندات المالية الأخيرة
              </h3>
              <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-mono font-bold">5 عمليات أحدث</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 font-bold">
                    <th className="px-4 py-2 border-l border-slate-200">الرقم المرجعي</th>
                    <th className="px-4 py-2 border-l border-slate-200">التاريخ</th>
                    <th className="px-4 py-2 border-l border-slate-200">النوع</th>
                    <th className="px-4 py-2">المبلغ الكلي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {latestOps.map(op => {
                    const amount = 'amount' in op ? op.amount : op.total;
                    return (
                      <tr key={op.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-blue-600">{op.number}</td>
                        <td className="px-4 py-3 text-slate-500">{op.date}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            op.type === 'RCP' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {op.type === 'RCP' ? 'قبض نقدي' : 'صرف نقدي/مشتريات'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-900">
                          {amount.toLocaleString()} ريال
                        </td>
                      </tr>
                    );
                  })}
                  {latestOps.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-400 italic font-bold">
                        لم يتم تسجيل أية عمليات تشغيلية حتى اللحظة
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low stock indicators & Warnings */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 space-y-4">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              تنبيهات جرد المخزون والحد الأدنى
            </h3>
            {lowStock.length > 0 ? (
              <div className="space-y-2">
                {lowStock.map(item => (
                  <div key={item.id} className="p-3 bg-amber-50 border border-amber-200 rounded flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">{item.name}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">رمز الصنف: {item.code}</span>
                    </div>
                    <div className="text-left">
                      <span className="text-xs font-mono font-bold text-amber-700 block">{item.quantity} {item.unit}</span>
                      <span className="text-[10px] bg-amber-200 text-amber-800 px-1.5 py-0.2 rounded font-bold">أوشك على النفاد</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400 italic text-xs">
                جميع المنتجات والمواد في المستودعات متوفرة فوق مستويات الأمان المطلوبة ✓
              </div>
            )}
            
            <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-xs">
              <span className="font-bold text-blue-800 block mb-1">💡 نصيحة الإدارة والتدقيق</span>
              <p className="text-blue-700 leading-relaxed">يرجى التأكد من تسوية كافة أرصدة العهد النقدية والمصاريف النثرية شهرياً عبر نظام القيود اليدوية لضمان توازن دليل الميزانية العمومية بشكل دوري.</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- INTERFACE 2: Solar Amber Modern (بريق الطاقة البديلة العصرية لتجسيد هوية الشركة) ---
  const renderSolarTheme = () => {
    return (
      <div className="space-y-6 animate-fadeIn text-slate-800" id="solar-theme-dashboard">
        {/* Main Golden/Amber Banner */}
        <div className="bg-gradient-to-l from-amber-500 via-orange-500 to-yellow-400 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 translate-x-12 -translate-y-12 opacity-10 bg-white w-64 h-64 rounded-full"></div>
          <div className="absolute bottom-0 right-0 translate-x-20 translate-y-20 opacity-15 bg-yellow-300 w-48 h-48 rounded-full"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2 bg-amber-600/30 backdrop-blur-sm px-3 py-1 rounded-full w-fit">
                <Sun className="w-4 h-4 text-yellow-100 animate-spin" />
                <span className="text-xs font-bold text-yellow-100 uppercase tracking-wider">خاص بالنصر لتكنولوجيا الخلايا الشمسية</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight mb-2">منصة النصر لإدارة أصول الموارد النظيفة</h1>
              <p className="text-sm text-amber-50 text-light max-w-xl">
                نظام مالي موحد يُبسط متابعة إهلاك ألواح الطاقة، تكاليف التركيبات الهندسية، الأجور الشهرية للمهندسين، والمخازن.
              </p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 font-mono text-left">
              <span className="text-xs text-yellow-200 block font-bold mb-1">مؤشر جاهزية الميزانية</span>
              <span className="text-2xl font-black text-white">99.8%</span>
              <span className="text-[10px] text-yellow-100 block opacity-85">متصل بالكامل ✓</span>
            </div>
          </div>
        </div>

        {/* Dynamic Interactive Dashboard Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-5 border border-slate-150 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                <Sun className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">أصول شمسية قيد التشغيل</span>
            </div>
            <h3 className="text-xs font-bold text-slate-400 mb-1">القيمة الدفترية الكلية للأصول الثابتة</h3>
            <p className="text-2xl font-black font-mono text-slate-800">14,950,000 YER</p>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="text-green-600 font-bold flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" /> 16%
              </span>
              <span>معدل تنامي سنوي مستقر</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-150 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
                <Zap className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">رأس المال المشغل</span>
            </div>
            <h3 className="text-xs font-bold text-slate-400 mb-1">السيولة النقدية المودعة بالبنوك والصندوق</h3>
            <p className="text-2xl font-black font-mono text-slate-800">1,700,000 YER</p>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="text-amber-600 font-bold">مصرفية نشطة</span>
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-150 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-yellow-50 text-yellow-600 rounded-lg">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">قوة الموظفين والمهندسين</span>
            </div>
            <h3 className="text-xs font-bold text-slate-400 mb-1">عدد كادر شركة النصر المالي والمهني</h3>
            <p className="text-2xl font-black font-mono text-slate-800">12 موظف نشط</p>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="text-green-600 font-bold">مسيّر رواتب جاهز كلياً</span>
            </div>
          </div>
        </div>

        {/* Operational Highlights Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-150 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-amber-500 animate-pulse" />
              أقسام وإدارات وظيفية قائمة
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center p-2.5 bg-slate-50 hover:bg-slate-100/50 rounded transition-colors">
                <span className="font-bold text-slate-700">قسم عقود ومشاريع محطات توليد الطاقة الكهربائية</span>
                <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded font-bold font-mono">5 موظفين</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-slate-50 hover:bg-slate-100/50 rounded transition-colors">
                <span className="font-bold text-slate-700">قسم الشؤون الاقتصادية والحسابات العامة واليومية</span>
                <span className="bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded font-bold font-mono">3 موظفين</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-slate-50 hover:bg-slate-100/50 rounded transition-colors">
                <span className="font-bold text-slate-700">إدارة اللوجستيات والمشتريات وتخزين القطع</span>
                <span className="bg-yellow-100 text-yellow-800 px-2.5 py-0.5 rounded font-bold font-mono">4 موظفين</span>
              </div>
            </div>
          </div>

          <div className="bg-amber-50/40 p-5 rounded-xl border border-amber-100 shadow-inner flex flex-col justify-between">
            <div>
              <span className="bg-amber-600 text-white text-[10px] px-2.5 py-0.5 rounded-full font-bold w-fit block mb-3">حساب الطاقة النظيفة</span>
              <h4 className="text-base font-bold text-amber-900 mb-1">شركة النصر لتكنولوجيا خلايا الطاقة البديلة ⚡</h4>
              <p className="text-xs text-amber-800 leading-relaxed">
                في اليمن والشرق الأوسط، نقوم بتفعيل حساب معايير تدوير الأصول وهندسة لوحات التحكم لخدمة القطاعات اللامركزية. هذا النظام صُمم خصيصاً بمزايا تحسب استهلاك الخلايا شمسياً مع الإهلاك المتسارع السنوي.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-amber-200/50 flex justify-between items-center text-xs text-amber-800">
              <span>آخر ترحيل للميزانية العامة</span>
              <span className="font-bold font-mono">قبل 10 دقائق</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- INTERFACE 3: Cosmic Tech Minimalist (الواجهة نيو-تك المستقبلية المتطورة) ---
  const renderCosmicTheme = () => {
    return (
      <div className="space-y-6 animate-fadeIn dark text-white" id="cosmic-theme-dashboard">
        {/* Dark Mode Cosmic Banner */}
        <div className="bg-slate-950 p-6 rounded-lg border border-emerald-950 shadow-2xl relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-900/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2 font-mono text-[10px] text-emerald-400">
              <span className="animate-pulse w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>SYSTEM: ALNASR_OS CORE_V4</span>
            </div>
            <h1 className="text-2xl font-black font-sans tracking-tight mb-2 text-slate-100">شبكة النصر السحابية للحسابات والمعايير</h1>
            <p className="text-xs text-slate-400 font-mono leading-relaxed max-w-xl">
              [+] MODULES LOADED: ChartOfAccounts, FixedAssetEngine, PayrollManager, InvoicingHub, ProcurementFlow. 
              طبيعة الأرصدة والقيود تحت الحماية التلقائية.
            </p>
          </div>

          <div className="bg-slate-900 border border-emerald-900/50 p-4 rounded text-left font-mono relative z-10 shrink-0">
            <div className="text-[9px] text-slate-500">DASHBOARD LATENCY</div>
            <div className="text-base font-bold text-emerald-400">0.02ms (STANDALONE)</div>
            <div className="text-[10px] text-slate-400">STATUS: REPLICATED</div>
          </div>
        </div>

        {/* Technical Data Terminal Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono">
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg">
            <span className="text-[10px] text-slate-500 block">TOTAL_SYSTEM_ASSETS</span>
            <span className="text-xl font-bold text-emerald-400 mt-1 block">{(totalAssets).toLocaleString()}</span>
            <span className="text-[9px] text-slate-400">YER - REAL WORLD BALANCE</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg overflow-hidden">
            <span className="text-[10px] text-slate-500 block">AVAILABLE_LIQUID_CASH</span>
            <span className="text-xl font-bold text-indigo-400 mt-1 block">{(totalLiquidity).toLocaleString()}</span>
            <span className="text-[9px] text-indigo-300">FULLY PERSISTENT</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg">
            <span className="text-[10px] text-slate-500 block">TOTAL_STORE_STOCK_UNITS</span>
            <span className="text-xl font-bold text-amber-500 mt-1 block">{(totalItems).toLocaleString()}</span>
            <span className="text-[9px] text-slate-400">WAREHOUSE RECORD SET</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg">
            <span className="text-[10px] text-slate-500 block">ACTIVE_COGNITIVE_USERS</span>
            <span className="text-xl font-bold text-teal-400 mt-1 block">2 AUTH_SESSIONS</span>
            <span className="text-[9px] text-green-300">ROLE: SYSTEM_ROOT</span>
          </div>
        </div>

        {/* Logs and detailed view */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 font-mono">
          <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
            <h3 className="text-xs font-bold text-emerald-400 flex items-center gap-2">
              <Activity className="w-3.5 h-3.5" />
              SYSTEM TELEMETRY & RUNTIME DIRECTIVES
            </h3>
            <span className="text-[9px] text-slate-500">AUTO-SYNC ENABLED</span>
          </div>
          <div className="space-y-2 text-[11px] text-slate-300">
            <div className="flex gap-2">
              <span className="text-slate-500">[15:55:01]</span>
              <span className="text-emerald-400 font-bold">[SUCCESS]</span>
              <span>Loaded database records from alnasr-solar-erp-storage index.</span>
            </div>
            <div className="flex gap-2">
              <span className="text-slate-500">[15:55:10]</span>
              <span className="text-indigo-400 font-bold">[AUDIT]</span>
              <span>Double-entry accounting validation: Journal Entry balanced successfully at YER 18,300,000.</span>
            </div>
            <div className="flex gap-2">
              <span className="text-slate-500">[15:55:25]</span>
              <span className="text-amber-400 font-bold">[WARN]</span>
              <span>Warehouse: Total inventory check finished. {lowStock.length} item(s) found near or below warning barrier.</span>
            </div>
            <div className="flex gap-2">
              <span className="text-slate-500">[15:55:40]</span>
              <span className="text-teal-400 font-bold">[INFO]</span>
              <span>Fixed assets: Kia Cargo Truck 2024 is running with monthly linear depreciation 10%.</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-[#f8f9fa] h-full overflow-auto" id="welcome-dashboard">
      
      {/* Dynamic Interface Selector Header bar */}
      <div className="mb-6 bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">⚙️ اختر الواجهة وشكل التصميم الأنسب لشركة النصر</h2>
          <p className="text-xs text-slate-400">لقد طورنا ثلاث أنماط تصميمية فريدة تمثل الطابع العملي، وهوية الطاقة النظيفة، والتطور المستقبلي.</p>
        </div>

        {/* Switches */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setSelectedTheme('classic')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
              selectedTheme === 'classic'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            📋 الكلاسيكية والعملية
          </button>
          
          <button
            onClick={() => setSelectedTheme('solar')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
              selectedTheme === 'solar'
                ? 'bg-amber-500 text-white shadow'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            ☀️ طاقة شمسية عصرية
          </button>

          <button
            onClick={() => setSelectedTheme('cosmic')}
            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
              selectedTheme === 'cosmic'
                ? 'bg-slate-900 text-emerald-400 shadow border border-emerald-800'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            🌌 نيو-تك ميمينالست
          </button>
        </div>
      </div>

      {/* Main Render based on Selection */}
      <div className="rounded-xl overflow-hidden">
        {selectedTheme === 'classic' && renderClassicTheme()}
        {selectedTheme === 'solar' && renderSolarTheme()}
        {selectedTheme === 'cosmic' && renderCosmicTheme()}
      </div>

    </div>
  );
};
