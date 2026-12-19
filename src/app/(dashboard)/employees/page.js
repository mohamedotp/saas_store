'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  Users,
  UserPlus,
  Shield,
  ShieldPlus,
  Mail,
  User,
  CheckCircle2,
  Clock,
  Loader2,
  AlertCircle,
  Plus
} from 'lucide-react';

export default function EmployeesPage() {
  const { hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState('employees'); // 'employees' | 'roles'

  // Data states
  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals & forms states
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);

  // Invite Form state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRoleId, setInviteRoleId] = useState('');
  const [submittingInvite, setSubmittingInvite] = useState(false);

  // Role Form state
  const [roleName, setRoleName] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [submittingRole, setSubmittingRole] = useState(false);

  const availableResources = [
    { key: 'products', label: 'المنتجات والأصناف' },
    { key: 'inventory', label: 'المخزون والحركات' },
    { key: 'sales', label: 'المبيعات والكاشير' },
    { key: 'purchases', label: 'المشتريات والموردين' },
    { key: 'customers', label: 'العملاء' },
    { key: 'expenses', label: 'المصروفات' },
    { key: 'reports', label: 'التقارير المالية' },
    { key: 'employees', label: 'الموظفون والصلاحيات' },
  ];

  const availableActions = [
    { key: 'READ', label: 'عرض' },
    { key: 'CREATE', label: 'إضافة' },
    { key: 'UPDATE', label: 'تعديل' },
    { key: 'DELETE', label: 'حذف' },
  ];

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [empRes, rolesRes] = await Promise.all([
        fetch('/api/employees'),
        fetch('/api/roles'),
      ]);

      const empData = await empRes.json();
      const rolesData = await rolesRes.json();

      if (empData.success) {
        setEmployees(empData.data);
      }
      if (rolesData.success) {
        setRoles(rolesData.data);
        if (rolesData.data.length > 0) {
          setInviteRoleId(rolesData.data[0].id);
        }
      }
    } catch (err) {
      console.error('Fetch employees data error:', err);
      setError('تعذر تحميل البيانات الحالية.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    setSubmittingInvite(true);
    setError('');

    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail,
          name: inviteName,
          roleId: inviteRoleId,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر إضافة الموظف');
      }

      setShowInviteModal(false);
      setInviteEmail('');
      setInviteName('');
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingInvite(false);
    }
  };

  const handlePermissionToggle = (resource, action) => {
    setSelectedPermissions((prev) => {
      const exists = prev.some((p) => p.resource === resource && p.action === action);
      if (exists) {
        return prev.filter((p) => !(p.resource === resource && p.action === action));
      } else {
        return [...prev, { resource, action }];
      }
    });
  };

  const handleRoleSubmit = async (e) => {
    e.preventDefault();
    if (selectedPermissions.length === 0) {
      setError('برجاء اختيار صلاحية واحدة على الأقل');
      return;
    }

    setSubmittingRole(true);
    setError('');

    try {
      const res = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: roleName,
          permissions: selectedPermissions,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || 'تعذر إنشاء الدور');
      }

      setShowRoleModal(false);
      setRoleName('');
      setSelectedPermissions([]);
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingRole(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">فريق العمل والأدوار</h1>
          <p className="text-xs text-gray-400">إدارة موظفي المتجر والأدوار وتحديد الصلاحيات بدقة</p>
        </div>

        <div className="flex items-center gap-3">
          {hasPermission('CREATE', 'roles') && (
            <button
              onClick={() => setShowRoleModal(true)}
              className="bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold px-4 py-2.5 rounded-xl border border-gray-700 flex items-center gap-2 transition-all"
            >
              <ShieldPlus className="w-4 h-4 text-purple-400" />
              <span>إنشاء دور جديد</span>
            </button>
          )}

          {hasPermission('CREATE', 'employees') && (
            <button
              onClick={() => setShowInviteModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>دعوة موظف جديد</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        <button
          onClick={() => setActiveTab('employees')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'employees'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>الموظفون المسجلون ({employees.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('roles')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'roles'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>الأدوار والصلاحيات ({roles.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center text-gray-400 text-xs items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
          <span>جاري تحميل بيانات الموظفين...</span>
        </div>
      ) : (
        <>
          {/* TAB 1: EMPLOYEES LIST */}
          {activeTab === 'employees' && (
            <div className="bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs text-gray-300">
                  <thead className="bg-gray-950/60 border-b border-gray-800 text-gray-400 uppercase">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">الموظف</th>
                      <th className="py-3.5 px-4 font-semibold">البريد الإلكتروني</th>
                      <th className="py-3.5 px-4 font-semibold">الدور المخصص</th>
                      <th className="py-3.5 px-4 font-semibold">حالة الحساب</th>
                      <th className="py-3.5 px-4 font-semibold">تاريخ الإضافة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60">
                    {employees.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-gray-500">
                          لا يوجد موظفون مضافون حالياً.
                        </td>
                      </tr>
                    ) : (
                      employees.map((emp) => (
                        <tr key={emp.id} className="hover:bg-gray-800/30 transition-all">
                          <td className="py-4 px-4 font-medium text-white flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs">
                              {emp.name?.[0] || 'U'}
                            </div>
                            <span>{emp.name}</span>
                          </td>
                          <td className="py-4 px-4 text-gray-400">{emp.email}</td>
                          <td className="py-4 px-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                              {emp.role?.name}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            {emp.status === 'ACTIVE' ? (
                              <span className="inline-flex items-center gap-1.5 text-emerald-400 text-[11px] font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" /> نشط
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-amber-400 text-[11px] font-medium">
                                <Clock className="w-3.5 h-3.5" /> قيد انتظار التسجيل
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-gray-500 text-[11px]">
                            {new Date(emp.createdAt).toLocaleDateString('ar-EG')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: ROLES & PERMISSIONS */}
          {activeTab === 'roles' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {roles.map((role) => (
                <div key={role.id} className="bg-gray-900/80 border border-gray-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                        <Shield className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-white text-sm">{role.name}</h3>
                    </div>
                    {role.tenantId === null && (
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-medium">
                        دور أساسي
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 border-t border-gray-800/60 pt-3">
                    <span className="text-[11px] font-semibold text-gray-400 block mb-2">الصلاحيات الممنوحة:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {role.permissions.map((p) => (
                        <span
                          key={p.id}
                          className="text-[10px] bg-gray-950 border border-gray-800 text-gray-300 px-2 py-1 rounded-md"
                        >
                          {p.action} : {p.resource}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* MODAL: INVITE EMPLOYEE */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-5">
            <h2 className="text-lg font-bold text-white">دعوة موظف جديد للمتجر</h2>

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">اسم الموظف</label>
                <div className="relative">
                  <User className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="محمود علي"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl pr-10 pl-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">البريد الإلكتروني للموظف</label>
                <div className="relative">
                  <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="cashier@store.com"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl pr-10 pl-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">الدور الوظيفي</label>
                <select
                  value={inviteRoleId}
                  onChange={(e) => setInviteRoleId(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-800 text-xs text-gray-400 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submittingInvite}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50"
                >
                  {submittingInvite ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>إرسال الدعوة</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE CUSTOM ROLE */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-white">إنشاء دور وصلاحيات مخصصة</h2>

            <form onSubmit={handleRoleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">اسم الدور</label>
                <input
                  type="text"
                  required
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="مساعد مبيعات / مشرف مخزن"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-3">حدد الصلاحيات:</label>

                <div className="space-y-3 bg-gray-950 p-4 rounded-xl border border-gray-800">
                  {availableResources.map((res) => (
                    <div key={res.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-800/60 pb-2">
                      <span className="text-xs font-medium text-white">{res.label}</span>
                      <div className="flex items-center gap-3">
                        {availableActions.map((act) => {
                          const isChecked = selectedPermissions.some(
                            (p) => p.resource === res.key && p.action === act.key
                          );
                          return (
                            <label key={act.key} className="flex items-center gap-1.5 text-xs text-gray-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handlePermissionToggle(res.key, act.key)}
                                className="rounded border-gray-800 text-indigo-600 focus:ring-0 bg-gray-900"
                              />
                              <span>{act.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-800 text-xs text-gray-400 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submittingRole}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 disabled:opacity-50"
                >
                  {submittingRole ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>حفظ الدور الجديد</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
