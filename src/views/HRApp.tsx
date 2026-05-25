import React, { useState } from 'react';
import { useERPStore, Employee } from '../store/erpStore';
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  DollarSign, 
  Briefcase, 
  UserPlus, 
  TrendingUp, 
  TrendingDown, 
  FileCheck, 
  Coins, 
  Printer, 
  X,
  CreditCard
} from 'lucide-react';

export const HRApp = () => {
  const employees = useERPStore((state) => state.employees) || [];
  const addEmployee = useERPStore((state) => state.addEmployee);
  const updateEmployee = useERPStore((state) => state.updateEmployee);
  const deleteEmployee = useERPStore((state) => state.deleteEmployee);
  const accounts = useERPStore((state) => state.accounts) || [];
  const addJournalEntry = useERPStore((state) => state.addJournalEntry);

  const [activeSubTab, setActiveSubTab] = useState<'directory' | 'payroll'>('directory');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    department: 'الهندسة والتركيبات',
    jobTitle: '',
    hiringDate: new Date().toISOString().split('T')[0],
    basicSalary: 300000,
    allowances: 50000,
    deductions: 0,
    status: 'active' as 'active' | 'suspended',
    bankAccountNumber: ''
  });

  // Payroll Sheet generation state
  const [payrollMonth, setPayrollMonth] = useState('2026-05');
  const [selectedSlipEmployee, setSelectedSlipEmployee] = useState<Employee | null>(null);
  const [isSalaryPosted, setIsSalaryPosted] = useState(false);

  const totalBasicSalaries = employees.reduce((sum, emp) => sum + (emp.basicSalary || 0), 0);
  const totalAllowances = employees.reduce((sum, emp) => sum + (emp.allowances || 0), 0);
  const totalDeductions = employees.reduce((sum, emp) => sum + (emp.deductions || 0), 0);
  const totalNetSalary = totalBasicSalaries + totalAllowances - totalDeductions;

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code || !formData.jobTitle) {
      alert('الرجاء تعبئة كافة الحقول الأساسية المطلوبة');
      return;
    }

    const employeeData: any = {
      code: formData.code,
      name: formData.name,
      department: formData.department,
      jobTitle: formData.jobTitle,
      hiringDate: formData.hiringDate,
      basicSalary: Number(formData.basicSalary),
      allowances: Number(formData.allowances),
      deductions: Number(formData.deductions),
      status: formData.status,
      bankAccountNumber: formData.bankAccountNumber
    };

    if (editingId) {
      updateEmployee(editingId, employeeData);
    } else {
      addEmployee({
        id: 'emp-' + Math.random().toString(36).substring(2, 9),
        ...employeeData
      });
    }

    setIsModalOpen(false);
    setEditingId(null);
  };

  const startEdit = (emp: Employee) => {
    setEditingId(emp.id);
    setFormData({
      code: emp.code,
      name: emp.name,
      department: emp.department,
      jobTitle: emp.jobTitle,
      hiringDate: emp.hiringDate,
      basicSalary: emp.basicSalary,
      allowances: emp.allowances,
      deductions: emp.deductions,
      status: emp.status,
      bankAccountNumber: emp.bankAccountNumber || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = (emp: Employee) => {
    if (confirm(`هل أنت متأكد من حذف ملف الموظف "${emp.name}" نهائياً من نظام الشركة؟`)) {
      deleteEmployee(emp.id);
    }
  };

  // Generate double entry journal voucher for salary payout
  const postPayrollToGL = () => {
    if (employees.length === 0) {
      alert('لا توجد سجلات موظفين لإصدار المسير المالي!');
      return;
    }

    // Double entry rules for Enterprise Payroll:
    // Debit node: Expenses -> Personnel Costs / Salaries (مصروف رواتب وأجور)
    // Credit node: Assets -> Cash or Bank (حساب الصندوق أو البنك المنصرف منه)
    const expenseAccount = accounts.find(a => a.id === 'expenses') || accounts.find(a => a.category === 'expenses');
    const cashAccount = accounts.find(a => a.id === 'main-cash') || accounts.find(a => !a.isGroup && a.category === 'assets');

    if (!expenseAccount || !cashAccount) {
      alert('لم نتمكن من العثور على حساب المصروفات أو الصندوق الرئيسي في الدليل المحاسبي!');
      return;
    }

    const journalNumber = `JV-PR-${Math.floor(Math.random() * 90000) + 10000}`;
    addJournalEntry({
      id: 'payroll-' + payrollMonth,
      number: journalNumber,
      date: new Date().toISOString().split('T')[0],
      notes: `مسير الرواتب والأجور لشهر ${payrollMonth} مع البدلات والاستقطاعات معتمد رسمياً للوجبة الحالية`,
      lines: [
        {
          id: 'jl-pr-1',
          accountId: expenseAccount.id,
          debit: totalNetSalary,
          credit: 0,
          description: `إثبات مصروف الرواتب والمستحقات والبدلات المعتمدة لشهر ${payrollMonth}`
        },
        {
          id: 'jl-pr-2',
          accountId: cashAccount.id,
          debit: 0,
          credit: totalNetSalary,
          description: `صرف وموافاة رواتب الموظفين نقداً من ${cashAccount.name}`
        }
      ]
    });

    setIsSalaryPosted(true);
    alert(`تم بنجاح توليد قيد اليومية العام بالرقم ${journalNumber} وترحيل الرواتب وتحديث حساب الصندوق والمصروفات بالكامل!`);
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 h-full flex flex-col bg-slate-50 overflow-hidden" id="hr-management-view">
      {/* Upper Module header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-3 bg-white p-3 rounded shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-indigo-600 text-white flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">🧑‍💼 نظام الموارد البشرية وإدارة الأجور المرتبطة</h2>
            <p className="text-[11px] text-slate-400">إدارة الكادر الوظيفي للشركات الكبيرة، وصيانة السجلات الإدارية ومسيرات الرواتب</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200">
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded transition-all duration-150 ${
              activeSubTab === 'directory' 
                ? 'bg-white text-indigo-700 shadow-sm' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => setActiveSubTab('directory')}
          >
            📋 دليل الموظفين الكلي
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded transition-all duration-150 ${
              activeSubTab === 'payroll' 
                ? 'bg-white text-indigo-700 shadow-sm' 
                : 'text-slate-600 hover:text-slate-800'
            }`}
            onClick={() => setActiveSubTab('payroll')}
          >
            💵 مسيّر الرواتب المعتمد
          </button>
        </div>
      </div>

      {activeSubTab === 'directory' ? (
        <div className="flex-1 flex flex-col overflow-hidden gap-4">
          {/* Top panel search and button */}
          <div className="bg-white p-3 rounded shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="relative w-full sm:w-80">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="البحث بالاسم، القسم، المسمى الوظيفي..."
                className="w-full pr-9 pl-3 py-1.5 text-xs border border-slate-300 rounded focus:border-indigo-500 bg-slate-50 focus:bg-white outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button
              onClick={() => {
                setEditingId(null);
                setFormData({
                  code: `EMP-${Math.floor(Math.random() * 900) + 100}`,
                  name: '',
                  department: 'الهندسة والتركيبات',
                  jobTitle: '',
                  hiringDate: new Date().toISOString().split('T')[0],
                  basicSalary: 350000,
                  allowances: 60000,
                  deductions: 0,
                  status: 'active',
                  bankAccountNumber: ''
                });
                setIsModalOpen(true);
              }}
              className="bg-[#2d3e50] hover:bg-slate-800 text-white px-4 py-1.5 rounded text-xs font-bold flex items-center gap-2 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              إضافة ملف موظف جديد
            </button>
          </div>

          {/* Grid Overview card */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-3 rounded shadow-sm border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 font-bold">القوى العاملة المسجلة</p>
                <p className="text-lg font-bold text-slate-800">{employees.length} موظفين</p>
              </div>
              <Briefcase className="w-8 h-8 text-indigo-500 opacity-60" />
            </div>
            <div className="bg-white p-3 rounded shadow-sm border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 font-bold">إجمالي المرتبات الأساسية</p>
                <p className="text-lg font-bold text-slate-800">{totalBasicSalaries.toLocaleString()} YER</p>
              </div>
              <DollarSign className="w-8 h-8 text-emerald-500 opacity-60" />
            </div>
            <div className="bg-white p-3 rounded shadow-sm border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 font-bold">إجمالي البدلات والمحفزات</p>
                <p className="text-lg font-bold text-slate-800">{totalAllowances.toLocaleString()} YER</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500 opacity-60" />
            </div>
            <div className="bg-white p-3 rounded shadow-sm border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 font-bold">الحساب المتوسط للراتب الصافي</p>
                <p className="text-lg font-bold text-slate-800">
                  {employees.length > 0 ? Math.round(totalNetSalary / employees.length).toLocaleString() : 0} YER
                </p>
              </div>
              <Coins className="w-8 h-8 text-amber-500 opacity-60" />
            </div>
          </div>

          {/* Table list of employees */}
          <div className="flex-1 overflow-auto bg-white border border-slate-200 rounded shadow-sm">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="px-4 py-2.5 border-b border-l border-slate-200 w-16 text-center">الرقم الكودي</th>
                  <th className="px-4 py-2.5 border-b border-l border-slate-200">الاسم والبيانات الشخصية</th>
                  <th className="px-4 py-2.5 border-b border-l border-slate-200">الإدارة / القسم</th>
                  <th className="px-4 py-2.5 border-b border-l border-slate-200">المسمى الوظيفي</th>
                  <th className="px-4 py-2.5 border-b border-l border-slate-200 text-center">الراتب الأساسي</th>
                  <th className="px-4 py-2.5 border-b border-l border-slate-200 text-center">البدلات</th>
                  <th className="px-4 py-2.5 border-b border-l border-slate-200 text-center">الاستقطاعات والدواعي</th>
                  <th className="px-4 py-2.5 border-b border-l border-slate-200 text-center font-bold">صافي المستحق</th>
                  <th className="px-4 py-2.5 border-b border-slate-200 w-24 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-slate-400 italic bg-white">
                      لا يوجد موظفون مضافون حالياً أو لا يوجد تطابق لخيارات البحث المطبقة
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => {
                    const net = emp.basicSalary + emp.allowances - emp.deductions;
                    return (
                      <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-2.5 border-b border-l border-slate-100 font-mono font-bold text-slate-600 text-center">{emp.code}</td>
                        <td className="px-4 py-2.5 border-b border-l border-slate-100">
                          <div className="font-bold text-slate-800 text-sm">{emp.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">تاريخ التعيين: {emp.hiringDate}</div>
                        </td>
                        <td className="px-4 py-2.5 border-b border-l border-slate-100 font-bold text-indigo-700">{emp.department}</td>
                        <td className="px-4 py-2.5 border-b border-l border-slate-100 font-bold text-slate-600">{emp.jobTitle}</td>
                        <td className="px-4 py-2.5 border-b border-l border-slate-100 text-center font-mono">
                          {emp.basicSalary.toLocaleString()} YER
                        </td>
                        <td className="px-4 py-2.5 border-b border-l border-slate-100 text-center font-mono text-emerald-600">
                          {emp.allowances > 0 ? `+${emp.allowances.toLocaleString()}` : '0'}
                        </td>
                        <td className="px-4 py-2.5 border-b border-l border-slate-100 text-center font-mono text-red-600">
                          {emp.deductions > 0 ? `-${emp.deductions.toLocaleString()}` : '0'}
                        </td>
                        <td className="px-4 py-2.5 border-b border-l border-slate-100 text-center font-mono font-bold text-indigo-900 bg-indigo-50/20">
                          {net.toLocaleString()} YER
                        </td>
                        <td className="px-4 py-2.5 border-b border-slate-100 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              title="تعديل بيانات الموظف"
                              onClick={() => startEdit(emp)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              title="حذف ملف الموظف"
                              onClick={() => handleDelete(emp)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden gap-4">
          {/* Payroll calculation and operations controls */}
          <div className="bg-white p-4 rounded shadow-sm border border-slate-200">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">حدد فترة مسير الرواتب للدفع والترحيل</label>
                  <input
                    type="month"
                    className="border border-slate-300 rounded px-3 py-1 bg-slate-50 text-xs font-mono font-bold outline-none"
                    value={payrollMonth}
                    onChange={(e) => {
                      setPayrollMonth(e.target.value);
                      setIsSalaryPosted(false);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">الرغبة في الترحيل لدفتر الأستاذ</label>
                  <button
                    onClick={postPayrollToGL}
                    disabled={isSalaryPosted}
                    className={`px-4 py-1.5 text-xs font-bold rounded flex items-center gap-2 transition-colors ${
                      isSalaryPosted 
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed' 
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    }`}
                  >
                    <FileCheck className="w-4 h-4" />
                    {isSalaryPosted ? '✓ تم ترحيل وصرف المسير لليومية العامة' : 'استحقاق وترحيل قيام صرف الأجور'}
                  </button>
                </div>
              </div>

              <div className="text-left bg-slate-50 p-2.5 border border-slate-200 rounded min-w-[200px]">
                <div className="text-[10px] font-bold text-slate-400">صافي المبالغ المستحقة للصرف (كامل الكادر)</div>
                <div className="text-xl font-mono font-bold text-indigo-800">{totalNetSalary.toLocaleString()} YER</div>
              </div>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden">
            {/* Left list of employees */}
            <div className="lg:col-span-2 flex flex-col overflow-hidden bg-white border border-slate-200 rounded shadow-sm">
              <div className="bg-slate-50 p-2 border-b border-slate-200 text-xs font-bold text-slate-700">
                سجلات الرواتب الفردية لشهر {payrollMonth}
              </div>
              <div className="flex-1 overflow-auto">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th className="px-3 py-2 border-l border-slate-200">الموظف</th>
                      <th className="px-3 py-2 border-l border-slate-200 text-center">الراتب الأساسي</th>
                      <th className="px-3 py-2 border-l border-slate-200 text-center">البدلات</th>
                      <th className="px-3 py-2 border-l border-slate-200 text-center">الجزاءات/الخصم</th>
                      <th className="px-3 py-2 border-l border-slate-200 text-center">صافي المرتب</th>
                      <th className="px-3 py-2 text-center w-28">إجراء ومراجعة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((emp) => {
                      const net = emp.basicSalary + emp.allowances - emp.deductions;
                      return (
                        <tr key={emp.id} className="hover:bg-slate-50 border-b border-slate-100">
                          <td className="px-3 py-2 border-l border-slate-100">
                            <div className="font-bold text-slate-800">{emp.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{emp.jobTitle}</div>
                          </td>
                          <td className="px-3 py-2 border-l border-slate-100 text-center font-mono">
                            {emp.basicSalary.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 border-l border-slate-100 text-center font-mono text-emerald-600">
                            {emp.allowances.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 border-l border-slate-100 text-center font-mono text-red-600">
                            {emp.deductions.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 border-l border-slate-100 text-center font-mono font-bold text-indigo-700">
                            {net.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <button
                              onClick={() => setSelectedSlipEmployee(emp)}
                              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1 rounded text-[10px] font-bold"
                            >
                              📂 عرض وإصدار قسيمة الدفع
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right side individual Pay slip preview */}
            <div className="bg-white border border-slate-200 rounded shadow-sm flex flex-col overflow-hidden">
              <div className="bg-slate-50 p-2.5 border-b border-slate-200 text-xs font-bold text-slate-700">
                📄 معاينة قسيمة الراتب الفردية المعتمدة (Pay slip)
              </div>
              
              {selectedSlipEmployee ? (
                <div className="flex-1 p-4 flex flex-col justify-between overflow-auto">
                  <div className="border border-dashed border-slate-300 p-4 rounded shadow-inner bg-slate-50/55 gap-3 flex flex-col">
                    <div className="text-center font-bold text-[#2d3e50] border-b border-slate-200 pb-2 text-sm">
                      شركة النصر سولار - Alnasr Solar Co.
                      <div className="text-[10px] text-slate-400 font-normal">قسيمة استلام راتب معتمدة لدفعة الموظف</div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">الاسم الكامل:</span>
                        <span className="font-bold text-slate-800">{selectedSlipEmployee.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">الرقم الوظيفي:</span>
                        <span className="font-bold text-slate-600 font-mono">{selectedSlipEmployee.code}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">القسم / المسمى:</span>
                        <span className="font-bold text-indigo-600">{selectedSlipEmployee.department} - {selectedSlipEmployee.jobTitle}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">نوع الاستلام:</span>
                        <span className="font-bold text-slate-600">تحويل بنكي / نقداً لشهر {payrollMonth}</span>
                      </div>
                    </div>

                    <div className="border-t border-b border-slate-200 py-3 my-2 space-y-1 bg-white p-2.5 rounded">
                      <div className="flex justify-between text-xs">
                        <span>المرتب الأساسي المتوافق:</span>
                        <span className="font-mono font-bold text-slate-700">{selectedSlipEmployee.basicSalary.toLocaleString()} YER</span>
                      </div>
                      <div className="flex justify-between text-xs text-emerald-600">
                        <span>البدلات والمستحقات المضافة:</span>
                        <span className="font-mono font-bold">{selectedSlipEmployee.allowances.toLocaleString()} YER</span>
                      </div>
                      <div className="flex justify-between text-xs text-red-600">
                        <span>الاستقطاعات، الجزاءات أو السلف:</span>
                        <span className="font-mono font-bold">-{selectedSlipEmployee.deductions.toLocaleString()} YER</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center bg-indigo-100 p-3 rounded text-indigo-900 border border-indigo-200">
                      <span className="font-bold text-xs">صافي المبلغ المستلم:</span>
                      <span className="font-mono text-base font-bold">
                        {(selectedSlipEmployee.basicSalary + selectedSlipEmployee.allowances - selectedSlipEmployee.deductions).toLocaleString()} YER
                      </span>
                    </div>

                    <div className="text-[10px] text-center text-slate-400 italic mt-4 border-t border-slate-100 pt-2">
                      تعتبر هذه القسيمة إثبات بموافقة المدير المالي ونظام الإدارة العامة.
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      window.print();
                    }}
                    className="w-full mt-4 bg-[#2d3e50] hover:bg-slate-800 text-white font-bold py-2 rounded text-xs flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    طباعة قسيمة الموظف الحالية
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 italic">
                  الرجاء تحديد موظف من القائمة لعرض قسيمة الدفع وإثبات الاستحقاق وتوليد القسيمة القابلة للطباعة
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Model screen insert/update Employee */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[150] p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-[#2d3e50] p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                <h3 className="font-bold">{editingId ? 'تحديث السجل الوظيفي للموظف' : 'تسجيل موظف جديد بالشركة'}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="hover:bg-slate-700 p-1 rounded transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">الرقم الوظيفي الكودي *</label>
                  <input 
                    type="text"
                    required
                    placeholder="مثال: EMP-101"
                    className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs font-mono"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">الاسم الكامل للموظف *</label>
                  <input 
                    type="text"
                    required
                    placeholder="مثال: خالد صقر الهلالي"
                    className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">القسم / الإدارة *</label>
                  <select
                    className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs bg-slate-50 focus:bg-white"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="الهندسة والتركيبات">الهندسة والتركيبات فوتو-فلطية</option>
                    <option value="الشؤون المالية">الشؤون المالية والحسابات</option>
                    <option value="المبيعات والتسويق">المبيعات والتسويق والمشتريات</option>
                    <option value="الدعم الفني والصيانة">الدعم الفني والصيانة</option>
                    <option value="الإدارة العامة والتشغيل">الإدارة العامة والتشغيل</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">المسمى الوظيفي الفعلي *</label>
                  <input 
                    type="text"
                    required
                    placeholder="مثال: مهندس خلايا شمسية ميداني"
                    className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">الراتب الأساسي (بالعملة المحلية YER) *</label>
                  <input 
                    type="number"
                    required
                    min={0}
                    className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs font-mono"
                    value={formData.basicSalary}
                    onChange={(e) => setFormData({ ...formData, basicSalary: Number(e.target.value) })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">البدلات والمحفزات الثابتة</label>
                  <input 
                    type="number"
                    min={0}
                    className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs font-mono"
                    value={formData.allowances}
                    onChange={(e) => setFormData({ ...formData, allowances: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">الحسومات وتأمين التقاعد (إن وجد)</label>
                  <input 
                    type="number"
                    min={0}
                    className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs font-mono"
                    value={formData.deductions}
                    onChange={(e) => setFormData({ ...formData, deductions: Number(e.target.value) })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">الحالة الوظيفية</label>
                  <select
                    className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs bg-slate-50 focus:bg-white"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'suspended' })}
                  >
                    <option value="active">نشط بالخدمة</option>
                    <option value="suspended">موقوف مؤقتاً</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">تاريخ التعيين والمباشرة</label>
                <input 
                  type="date"
                  className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs font-mono"
                  value={formData.hiringDate}
                  onChange={(e) => setFormData({ ...formData, hiringDate: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">الحساب البنكي / الايبان لتحويل المبالغ</label>
                <input 
                  type="text"
                  placeholder="مثال: YER-112100054"
                  className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none text-xs font-mono text-left"
                  dir="ltr"
                  value={formData.bankAccountNumber}
                  onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                />
              </div>

              <div className="pt-4 flex gap-2">
                <button 
                  type="submit" 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded text-xs transition"
                >
                  {editingId ? 'حفظ التحديثات' : 'تسجيل الموظف'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded text-xs"
                >
                  إلغاء الأمر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
