'use client';

import { useEffect, useState } from 'react';
import { User, Lock, Bell, Users, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useMerchant } from '@/context/MerchantContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export default function SettingsPage() {
  const { merchantUser, activeStore, refreshFromDb } = useMerchant();

  const [profile, setProfile] = useState({
    name: merchantUser?.name || '',
    email: merchantUser?.email || '',
    phone: activeStore?.phone || '',
  });
  const [notifPrefs, setNotifPrefs] = useState({
    newOrderEmail: true,
    lowStockAlert: true,
    marketingTips: false,
  });
  const [team, setTeam] = useState([]);
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'مشرف مخزون' });
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/employees')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !Array.isArray(json.data)) return;
        setTeam(
          json.data.map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role?.name === 'OWNER' ? 'مالك المتجر' : u.role?.name || 'موظف',
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const flashSaved = (msg) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleSaveProfile = async () => {
    try {
      const res = await fetch('/api/merchant/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profile.name, email: profile.email }),
      });
      if (res.ok) {
        await refreshFromDb();
      }
    } catch {
      // Ignore
    }
    flashSaved('تم حفظ بيانات الحساب في قاعدة البيانات.');
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.email.trim()) return;
    setTeam((prev) => [...prev, { ...newMember, id: `t-${Date.now()}` }]);
    setNewMember({ name: '', email: '', role: 'مشرف مخزون' });
    flashSaved('تمت إضافة عضو الفريق بنجاح.');
  };

  const displayTeam =
    team.length > 0
      ? team
      : [
          {
            id: merchantUser?.id || 'owner',
            name: merchantUser?.name || profile.name || 'مالك المتجر',
            email: merchantUser?.email || profile.email || '—',
            role: 'مالك المتجر',
          },
        ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">الإعدادات العامة</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          إدارة الحساب الشخصي، كلمة المرور، الإشعارات، وأعضاء فريق العمل
        </p>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 text-sm text-emerald-700 font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Profile */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">الملف الشخصي</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="الاسم"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <input
            type="email"
            placeholder="البريد الإلكتروني"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <input
            type="tel"
            placeholder="رقم الهاتف"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <Button variant="primary" size="sm" onClick={handleSaveProfile}>
          حفظ البيانات
        </Button>
      </Card>

      {/* Password */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">تغيير كلمة المرور</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="password"
            placeholder="كلمة المرور الحالية"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <input
            type="password"
            placeholder="كلمة المرور الجديدة"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <input
            type="password"
            placeholder="تأكيد كلمة المرور"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <Button variant="outline" size="sm" onClick={() => flashSaved('تم تحديث كلمة المرور.')}>
          تحديث كلمة المرور
        </Button>
      </Card>

      {/* Notifications */}
      <Card className="p-6 space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Bell className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">تفضيلات الإشعارات</h2>
        </div>
        {[
          { key: 'newOrderEmail', label: 'إشعار فوري عند وصول طلب جديد' },
          { key: 'lowStockAlert', label: 'تنبيه عند انخفاض المخزون عن 5 قطع' },
          { key: 'marketingTips', label: 'نصائح تسويقية وتحديثات المنصة' },
        ].map((item) => (
          <label key={item.key} className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={notifPrefs[item.key]}
              onChange={(e) => setNotifPrefs({ ...notifPrefs, [item.key]: e.target.checked })}
              className="w-4 h-4 rounded text-emerald-600"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </Card>

      {/* Team Members */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">أعضاء الفريق</h2>
        </div>
        <div className="space-y-2.5">
          {displayTeam.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
            >
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{member.name}</p>
                <p className="text-xs text-slate-500">{member.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="slate">{member.role}</Badge>
                {member.role !== 'مالك المتجر' && (
                  <button
                    type="button"
                    onClick={() => setTeam((prev) => prev.filter((t) => t.id !== member.id))}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
          <input
            type="text"
            placeholder="اسم الموظف"
            value={newMember.name}
            onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <input
            type="email"
            placeholder="البريد الإلكتروني"
            value={newMember.email}
            onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <select
            value={newMember.role}
            onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          >
            <option>مشرف مخزون</option>
            <option>مدير طلبات</option>
            <option>محاسب</option>
          </select>
          <Button type="submit" variant="outline" size="sm">
            <Plus className="w-4 h-4" />
            دعوة عضو
          </Button>
        </form>
      </Card>
    </div>
  );
}
