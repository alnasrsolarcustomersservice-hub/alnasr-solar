import React, { useState } from 'react';
import { useERPStore, User } from '../store/erpStore';
import { 
  Plus, 
  X, 
  Edit, 
  Trash2, 
  UserCheck, 
  Key, 
  Search,
  Shield,
  Briefcase
} from 'lucide-react';

export const Users = () => {
  const users = useERPStore((state) => state.users);
  const currentUser = useERPStore((state) => state.currentUser);
  const addUser = useERPStore((state) => state.addUser);
  const updateUser = useERPStore((state) => state.updateUser);
  const deleteUser = useERPStore((state) => state.deleteUser);

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newUser, setNewUser] = useState({
    username: '',
    name: '',
    role: 'user' as 'admin' | 'user',
    password: ''
  });

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.username || !newUser.name) {
      alert('الرجاء إدخال اسم المستخدم والاسم الكامل');
      return;
    }

    if (editingId) {
      // Edit User
      const updatedData: Partial<User> = {
        username: newUser.username,
        name: newUser.name,
        role: newUser.role
      };
      if (newUser.password) {
        updatedData.password = newUser.password;
      }
      updateUser(editingId, updatedData);
    } else {
      // Add User
      if (!newUser.password) {
        alert('الرجاء إدخال كلمة مرور للمستخدم الجديد');
        return;
      }
      addUser({
        id: Math.random().toString(36).substr(2, 9),
        username: newUser.username,
        name: newUser.name,
        role: newUser.role,
        password: newUser.password
      });
    }

    setIsModalOpen(false);
    setEditingId(null);
    setNewUser({ username: '', name: '', role: 'user', password: '' });
  };

  const handleEditClick = (user: User) => {
    setEditingId(user.id);
    setNewUser({
      username: user.username,
      name: user.name,
      role: user.role,
      password: '' // Keep empty to indicate no change unless typed
    });
    setIsModalOpen(true);
  };

  const handleDeleteClick = (user: User) => {
    if (user.id === currentUser?.id) {
      alert('لا يمكنك حذف المستخدم الحالي المسجل به دخولك');
      return;
    }
    if (user.username === 'admin') {
      alert('لا يمكن حذف المدير العام الافتراضي للنظام');
      return;
    }
    if (window.confirm(`هل أنت متأكد من حذف المستخدم "${user.name}"؟`)) {
      deleteUser(user.id);
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 h-full flex flex-col bg-white overflow-hidden" id="users-manager-view">
      {/* Header toolbar */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-800">👤 إدارة وصلاحيات المستخدمين</h2>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded text-sm font-bold flex items-center gap-2 transition-colors duration-200"
            onClick={() => {
              setEditingId(null);
              setNewUser({ username: '', name: '', role: 'user', password: '' });
              setIsModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            إضافة مستخدم جديد
          </button>
        </div>
      </div>

      {/* Search and status overview */}
      <div className="mb-4 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50 p-3 rounded border border-slate-200">
        <div className="relative w-full sm:w-72">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="بحث باسم المستخدم أو الاسم الكامل..."
            className="w-full pr-9 pl-3 py-1.5 text-xs border border-slate-300 rounded outline-none bg-white focus:border-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="text-xs text-slate-500 font-bold flex gap-4">
          <span>إجمالي المستخدمين: <span className="text-indigo-600">{users.length}</span></span>
          <span>المسجل حالياً: <span className="text-emerald-600">{currentUser?.name} ({currentUser?.role})</span></span>
        </div>
      </div>

      {/* Users database list */}
      <div className="flex-1 overflow-auto border border-slate-200 rounded">
        <table className="w-full text-right border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="px-4 py-2 border-b border-l border-slate-200 w-16 text-center">م</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">اسم الحساب (Username)</th>
              <th className="px-4 py-2 border-b border-l border-slate-200">الاسم الكامل للمستخدم</th>
              <th className="px-4 py-2 border-b border-l border-slate-200 w-32 text-center">نوع الصلاحيات</th>
              <th className="px-4 py-2 border-b border-l border-slate-200 w-36 text-center">حالة الحساب</th>
              <th className="px-4 py-2 border-b border-slate-200 w-28 text-center">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400 italic">لا توجد سجلات مطابقة للبحث</td>
              </tr>
            ) : (
              filteredUsers.map((user, idx) => (
                <tr key={user.id} className="hover:bg-indigo-50/20 transition-colors">
                  <td className="px-4 py-2 border-b border-l border-slate-100 text-center font-mono">{idx + 1}</td>
                  <td className="px-4 py-2 border-b border-l border-slate-100 font-bold">{user.username}</td>
                  <td className="px-4 py-2 border-b border-l border-slate-100">{user.name}</td>
                  <td className="px-4 py-2 border-b border-l border-slate-100 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      user.role === 'admin' 
                        ? 'bg-red-100 text-red-700' 
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {user.role === 'admin' ? 'مدير كامل الصلاحيات' : 'محاسب / مستخدم'}
                    </span>
                  </td>
                  <td className="px-4 py-2 border-b border-l border-slate-100 text-center">
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      نشط حالياً
                    </span>
                  </td>
                  <td className="px-4 py-2 border-b border-slate-100 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button 
                        className="p-1 hover:bg-blue-100 text-blue-600 rounded" 
                        title="تعديل المستخدم"
                        onClick={() => handleEditClick(user)}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        className="p-1 hover:bg-red-100 text-red-600 rounded" 
                        title="حذف المستخدم"
                        onClick={() => handleDeleteClick(user)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Dialog / Modal form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                <h3 className="font-bold">{editingId ? 'تعديل بيانات المستخدم' : 'إضافة مستخدم جديد للنظام'}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="hover:bg-indigo-700 p-1 rounded transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">الاسم الكامل للموظف/المستخدم</label>
                <input 
                  type="text"
                  placeholder="مثال: محمد صالح العمري"
                  className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none bg-slate-50 focus:bg-white text-xs"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">اسم الحساب للدخول (Username)</label>
                <input 
                  type="text"
                  placeholder="مثال: m.omari"
                  className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none bg-slate-50 focus:bg-white text-xs font-mono text-left"
                  dir="ltr"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">كلمة المرور (Password)</label>
                <input 
                  type="password"
                  placeholder={editingId ? "اتركها فارغة لعدم تغيير كلمة المرور" : "أدخل كلمة المرور"}
                  className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none bg-slate-50 focus:bg-white text-xs"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required={!editingId}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">مستوى الصلاحيات (Role)</label>
                <select 
                  className="w-full border border-slate-300 rounded px-3 py-1.5 outline-none bg-slate-50 focus:bg-white text-xs"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'admin' | 'user' })}
                >
                  <option value="user">محاسب عادي (صلاحيات محدودة)</option>
                  <option value="admin">مدير نظام كامل الصلاحيات</option>
                </select>
              </div>

              <div className="pt-4 flex gap-2">
                <button 
                  type="submit" 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded text-xs transition-colors duration-200"
                >
                  {editingId ? 'تحديث الصلاحيات' : 'إضافة وتفعيل'}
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
