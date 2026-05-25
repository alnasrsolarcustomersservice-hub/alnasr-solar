import React, { useState } from 'react';
import { useERPStore, GenericEntity } from '../store/erpStore';
import { Plus, Search, Edit, Trash2, Printer, Download, X } from 'lucide-react';

interface GenericListProps {
  type: 'customers' | 'suppliers' | 'stores' | 'groups' | 'currencies';
  title: string;
}

export const GenericList = ({ type, title }: GenericListProps) => {
  const entities = useERPStore((state) => state[type]) as GenericEntity[];
  const deleteGeneric = useERPStore((state) => state.deleteGeneric);
  const addGeneric = useERPStore((state) => state.addGeneric);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const updateGeneric = useERPStore((state) => state.updateGeneric);

  const [newEntity, setNewEntity] = useState({
    code: '',
    name: '',
    phone: '',
    address: ''
  });

  const filtered = entities.filter(e => 
    e.name.includes(searchTerm) || e.code.includes(searchTerm)
  );

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من الحذف؟')) {
      deleteGeneric(type, id);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntity.code || !newEntity.name) {
      alert('الرجاء إدخال الكود والاسم');
      return;
    }
    if (editingId) {
      updateGeneric(type, editingId, newEntity);
    } else {
      addGeneric(type, {
        id: Math.random().toString(36).substr(2, 9),
        ...newEntity
      });
    }
    setIsModalOpen(false);
    setEditingId(null);
    setNewEntity({ code: '', name: '', phone: '', address: '' });
  };

  const handleEditClick = (entity: GenericEntity) => {
    setEditingId(entity.id);
    setNewEntity({
      code: entity.code,
      name: entity.name,
      phone: entity.phone || '',
      address: entity.address || ''
    });
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 h-full flex flex-col bg-white relative">
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-slate-800">{title}</h2>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="بحث..." 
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
              setEditingId(null);
              setNewEntity({ code: '', name: '', phone: '', address: '' });
              setIsModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            إضافة جديد
          </button>
          <button className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded text-sm font-bold flex items-center gap-2 border border-slate-300">
            <Printer className="w-4 h-4" />
            طباعة
          </button>
        </div>
      </div>

      {/* Add Entity Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold">{editingId ? `تعديل البيانات في ${title}` : `إضافة جديدة لـ ${title}`}</h3>
              <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">الكود</label>
                <input 
                  type="text" 
                  className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                  value={newEntity.code}
                  onChange={(e) => setNewEntity({...newEntity, code: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">الاسم</label>
                <input 
                  type="text" 
                  className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                  value={newEntity.name}
                  onChange={(e) => setNewEntity({...newEntity, name: e.target.value})}
                  required
                />
              </div>
              {(type === 'customers' || type === 'suppliers') && (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">الهاتف</label>
                    <input 
                      type="text" 
                      className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                      value={newEntity.phone}
                      onChange={(e) => setNewEntity({...newEntity, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">العنوان</label>
                    <input 
                      type="text" 
                      className="w-full p-2 border border-slate-300 rounded text-sm outline-none focus:ring-1 focus:ring-blue-500"
                      value={newEntity.address}
                      onChange={(e) => setNewEntity({...newEntity, address: e.target.value})}
                    />
                  </div>
                </>
              )}
              <div className="flex gap-2 pt-4">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition-colors">حفظ البيانات</button>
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
              <th className="px-4 py-2 border-b border-l border-slate-200 w-32">الكود</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">الاسم</th>
              {(type === 'customers' || type === 'suppliers') && (
                <>
                  <th className="px-4 py-2 border-b border-l border-slate-200">الهاتف</th>
                  <th className="px-4 py-2 border-b border-l border-slate-200">العنوان</th>
                </>
              )}
              <th className="px-4 py-2 border-b border-slate-200 text-center w-32">العمليات</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(e => (
              <tr key={e.id} className="hover:bg-blue-50 transition-colors">
                <td className="px-4 py-2 border-b border-l border-slate-100 font-mono">{e.code}</td>
                <td className="px-4 py-2 border-b border-l border-slate-100 font-bold">{e.name}</td>
                {(type === 'customers' || type === 'suppliers') && (
                  <>
                    <td className="px-4 py-2 border-b border-l border-slate-100">{e.phone || '--'}</td>
                    <td className="px-4 py-2 border-b border-l border-slate-100">{e.address || '--'}</td>
                  </>
                )}
                <td className="px-4 py-2 border-b border-slate-100 text-center font-bold">
                  <div className="flex items-center justify-center gap-2">
                    <button 
                      className="p-1 hover:bg-blue-100 text-blue-600 rounded"
                      onClick={() => handleEditClick(e)}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      className="p-1 hover:bg-red-100 text-red-600 rounded"
                      onClick={() => handleDelete(e.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 bg-[#f8f9fa] p-2 border border-slate-200 rounded text-xs font-bold text-slate-600">
        <span>إجمالي العدد: {filtered.length}</span>
      </div>
    </div>
  );
};
