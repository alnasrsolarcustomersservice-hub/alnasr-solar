import React, { useState } from 'react';
import { useERPStore, Account } from '../store/erpStore';
import { Plus, Search, Edit, Trash2, Printer, Download, X, BookOpen, ChevronDown, ChevronRight, Folder, FileText } from 'lucide-react';

const AccountRow = ({ 
  account, 
  level, 
  onAddSub, 
  expanded, 
  onToggle, 
  hasChildren,
  onEdit,
  onDelete
}: { 
  account: Account; 
  level: number; 
  onAddSub: (parent: Account) => void;
  expanded: boolean;
  onToggle: () => void;
  hasChildren: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  return (
    <tr className={`hover:bg-blue-50 transition-colors ${account.isGroup ? 'bg-slate-50/50' : ''}`}>
      <td className="px-4 py-2 border-b border-l border-slate-100 font-mono">
        <div className="flex items-center" style={{ paddingRight: `${level * 20}px` }}>
          {hasChildren ? (
            <button onClick={onToggle} className="p-1 hover:bg-slate-200 rounded mr-1">
              {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
          ) : (
            <span className="w-5 mr-1"></span>
          )}
          {account.isGroup ? <Folder className="w-4 h-4 text-amber-500 ml-2" /> : <FileText className="w-4 h-4 text-blue-400 ml-2" />}
          {account.code}
        </div>
      </td>
      <td className={`px-4 py-2 border-b border-l border-slate-100 ${account.isGroup ? 'font-bold' : ''}`}>
        {account.name}
      </td>
      <td className="px-4 py-2 border-b border-l border-slate-100">
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${account.type === 'debit' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
          {account.type === 'debit' ? 'مدين' : 'دائن'}
        </span>
      </td>
      <td className={`px-4 py-2 border-b border-l border-slate-100 font-bold ${account.balance < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
        {account.balance.toLocaleString()}
      </td>
      <td className="px-4 py-2 border-b border-slate-100 text-center">
        <div className="flex items-center justify-center gap-2">
          {account.isGroup && (
            <button 
              className="p-1 hover:bg-emerald-100 text-emerald-600 rounded" 
              title="إضافة حساب فرعي"
              onClick={() => onAddSub(account)}
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
          <button 
            className="p-1 hover:bg-blue-100 text-blue-600 rounded" 
            title="تعديل"
            onClick={onEdit}
          >
            <Edit className="w-4 h-4" />
          </button>
          <button 
            className="p-1 hover:bg-red-100 text-red-600 rounded" 
            title="حذف"
            onClick={onDelete}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export const Accounts = () => {
  const accounts = useERPStore((state) => state.accounts);
  const addAccount = useERPStore((state) => state.addAccount);
  const updateAccount = useERPStore((state) => state.updateAccount);
  const deleteAccount = useERPStore((state) => state.deleteAccount);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<string[]>(['assets', 'liabilities', 'equity', 'revenue', 'expenses']);
  
  const [newAccount, setNewAccount] = useState<Partial<Account>>({
    code: '',
    name: '',
    type: 'debit',
    balance: 0,
    parentId: undefined,
    level: 1,
    category: 'assets',
    isGroup: false
  });

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccount.code || !newAccount.name) {
      alert('الرجاء إدخال الكود والاسم');
      return;
    }

    if (isEditMode && editingId) {
      updateAccount(editingId, {
        code: newAccount.code!,
        name: newAccount.name!,
        type: newAccount.type as 'debit' | 'credit',
        balance: newAccount.balance || 0,
        isGroup: newAccount.isGroup || false
      });
    } else {
      addAccount({
        id: Math.random().toString(36).substr(2, 9),
        code: newAccount.code!,
        name: newAccount.name!,
        type: newAccount.type as 'debit' | 'credit',
        balance: newAccount.balance || 0,
        parentId: newAccount.parentId,
        level: newAccount.level || 1,
        category: newAccount.category as any,
        isGroup: newAccount.isGroup || false
      });
    }
    setIsModalOpen(false);
    setIsEditMode(false);
    setEditingId(null);
    setNewAccount({ code: '', name: '', type: 'debit', balance: 0, level: 1, category: 'assets', isGroup: false });
  };

  const openAddSubModal = (parent: Account) => {
    setIsEditMode(false);
    setNewAccount({
      parentId: parent.id,
      level: parent.level + 1,
      category: parent.category,
      type: parent.type,
      code: parent.code + (accounts.filter(a => a.parentId === parent.id).length + 1).toString(),
      isGroup: false,
      balance: 0
    });
    setIsModalOpen(true);
  };

  const openEditModal = (account: Account) => {
    setIsEditMode(true);
    setEditingId(account.id);
    setNewAccount({
      ...account
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الحساب؟')) {
      deleteAccount(id);
    }
  };

  const renderTree = (parentId: string | undefined = undefined, level = 0) => {
    const children = accounts.filter(a => a.parentId === parentId)
      .sort((a, b) => a.code.localeCompare(b.code));

    return children.map(acc => {
      const isExpanded = expandedIds.includes(acc.id);
      const hasChildren = accounts.some(a => a.parentId === acc.id);
      
      if (searchTerm && !acc.name.includes(searchTerm) && !acc.code.includes(searchTerm) && !hasChildren) {
        return null;
      }

      return (
        <React.Fragment key={acc.id}>
          <AccountRow 
            account={acc} 
            level={level} 
            onAddSub={openAddSubModal}
            expanded={isExpanded}
            onToggle={() => toggleExpand(acc.id)}
            hasChildren={hasChildren}
            onEdit={() => openEditModal(acc)}
            onDelete={() => handleDelete(acc.id)}
          />
          {isExpanded && renderTree(acc.id, level + 1)}
        </React.Fragment>
      );
    });
  };

  return (
    <div className="p-4 h-full flex flex-col bg-white relative">
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-500" />
            📖 دليل الحسابات (شجرة الحسابات)
          </h2>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="بحث عن حساب..." 
              className="pr-10 pl-4 py-1.5 border border-slate-300 rounded text-sm w-64 focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-bold flex items-center gap-2"
            onClick={() => {
              setNewAccount({ code: '', name: '', type: 'debit', balance: 0, level: 1, category: 'assets', isGroup: true });
              setIsModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            إضافة حساب رئيسي
          </button>
          <button 
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded text-sm font-bold flex items-center gap-2 border border-slate-300"
            onClick={() => window.print()}
          >
            <Printer className="w-4 h-4" />
            طباعة
          </button>
        </div>
      </div>

      {/* Add Account Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold">
                {newAccount.parentId ? `إضافة حساب فرعي لـ: ${accounts.find(a => a.id === newAccount.parentId)?.name}` : 'إضافة حساب جديد'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddAccount} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">كود الحساب</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    value={newAccount.code}
                    onChange={(e) => setNewAccount({...newAccount, code: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">نوع الحساب</label>
                  <select 
                    className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    value={newAccount.isGroup ? 'group' : 'account'}
                    onChange={(e) => setNewAccount({...newAccount, isGroup: e.target.value === 'group'})}
                  >
                    <option value="account">حساب فرعي</option>
                    <option value="group">حساب رئيسي (مجموعة)</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">اسم الحساب</label>
                <input 
                  type="text" 
                  className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                  value={newAccount.name}
                  onChange={(e) => setNewAccount({...newAccount, name: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">طبيعة الحساب</label>
                  <select 
                    className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    value={newAccount.type}
                    onChange={(e) => setNewAccount({...newAccount, type: e.target.value as any})}
                  >
                    <option value="debit">مدين</option>
                    <option value="credit">دائن</option>
                  </select>
                </div>
                {!newAccount.parentId && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">التصنيف</label>
                    <select 
                      className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                      value={newAccount.category}
                      onChange={(e) => setNewAccount({...newAccount, category: e.target.value as any})}
                    >
                      <option value="assets">الأصول</option>
                      <option value="liabilities">الخصوم</option>
                      <option value="equity">حقوق الملكية</option>
                      <option value="revenue">الإيرادات</option>
                      <option value="expenses">المصروفات</option>
                    </select>
                  </div>
                )}
              </div>
              {!newAccount.isGroup && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">الرصيد الافتتاحي</label>
                  <input 
                    type="number" 
                    className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                    value={newAccount.balance}
                    onChange={(e) => setNewAccount({...newAccount, balance: parseFloat(e.target.value)})}
                  />
                </div>
              )}
              <div className="flex gap-2 pt-4">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition-colors">حفظ الحساب</button>
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 py-2 rounded font-bold hover:bg-slate-200 transition-colors">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto border border-slate-200 rounded">
        <table className="w-full text-sm text-right border-collapse">
          <thead className="bg-[#f0f0f0] text-slate-700 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-2 border-b border-l border-slate-200">كود الحساب</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">اسم الحساب</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">النوع</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">الرصيد الحالي</th>
              <th className="px-4 py-2 border-b border-slate-200 text-center">العمليات</th>
            </tr>
          </thead>
          <tbody>
            {renderTree()}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 bg-[#f8f9fa] p-2 border border-slate-200 rounded flex items-center justify-between text-xs font-bold text-slate-600">
        <span>إجمالي عدد الحسابات: {accounts.length}</span>
        <div className="flex gap-4">
          <span>إجمالي الأصول: {accounts.find(a => a.id === 'assets')?.balance.toLocaleString()}</span>
          <span>إجمالي الخصوم: {accounts.find(a => a.id === 'liabilities')?.balance.toLocaleString()}</span>
          <span>إجمالي المدين: {accounts.filter(a => a.type === 'debit').reduce((s, a) => s + a.balance, 0).toLocaleString()}</span>
          <span>إجمالي الدائن: {accounts.filter(a => a.type === 'credit').reduce((s, a) => s + a.balance, 0).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};
