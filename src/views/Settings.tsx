import React, { useState } from 'react';
import { useERPStore } from '../store/erpStore';
import { Save, ShieldCheck, Globe, Database, Bell, UserCheck } from 'lucide-react';

export const Settings = () => {
  const exchangeRate = useERPStore((state) => state.exchangeRate);
  const setExchangeRate = useERPStore((state) => state.setExchangeRate);
  const systemName = useERPStore((state) => state.systemName);
  const setSystemName = useERPStore((state) => state.setSystemName);

  const [localRate, setLocalRate] = useState(exchangeRate);
  const [localName, setLocalName] = useState(systemName);

  const handleSave = () => {
    setExchangeRate(localRate);
    setSystemName(localName);
    alert('تم حفظ الإعدادات بنجاح');
  };

  return (
    <div className="p-8 bg-[#f8f9fa] h-full overflow-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8 border-b border-slate-200 pb-4">
          <div className="w-12 h-12 bg-slate-800 text-white rounded-full flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">⚙️ إعدادات النظام</h1>
            <p className="text-slate-500">تخصيص إعدادات النظام والقواعد العامة</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded shadow-sm border border-slate-200 space-y-6">
            <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4">
              <Globe className="w-4 h-4 text-blue-500" />
              الإعدادات العامة
            </h3>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600">اسم النظام</label>
              <input 
                type="text" 
                className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600">سعر صرف الدولار (YER)</label>
              <input 
                type="number" 
                className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500 font-bold text-blue-600"
                value={localRate}
                onChange={(e) => setLocalRate(parseFloat(e.target.value))}
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded shadow-sm border border-slate-200 space-y-6">
            <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4">
              <Database className="w-4 h-4 text-amber-500" />
              قاعدة البيانات والأمان
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-100">
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-bold text-slate-600">التنبيهات التلقائية</span>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4" />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-100">
                <div className="flex items-center gap-3">
                  <UserCheck className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-bold text-slate-600">تسجيل الدخول الثنائي</span>
                </div>
                <input type="checkbox" className="w-4 h-4" />
              </div>

              <button className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded text-sm font-bold border border-slate-300 transition-colors">
                💾 تصدير قاعدة البيانات (SQL)
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button 
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-12 py-2.5 rounded font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95"
            onClick={handleSave}
          >
            <Save className="w-5 h-5" />
            حفظ كافة التغييرات
          </button>
        </div>
      </div>
    </div>
  );
};
