import React from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { StatusBadge } from '@/components/status-badge';

interface UserRow {
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
}

export default function AdminUsers({ users }: { users: { data: UserRow[] } }) {
    const update = (id: number, role: string, status: string) => {
        router.patch(`/admin/users/${id}`, { role, status });
    };

    return (
        <AdminLayout title="Users & Roles">
            <Head title="Users & Roles" />
            <div className="rounded-2xl border border-[var(--oltag-border)] bg-[var(--oltag-surface)] overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--oltag-border)] bg-[var(--oltag-bg)] text-xs uppercase text-[var(--oltag-muted)]">
                        <tr>
                            <th className="px-6 py-3">Name</th>
                            <th className="px-6 py-3">Email</th>
                            <th className="px-6 py-3">Role</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--oltag-border)]">
                        {users.data.map((u) => (
                            <tr key={u.id}>
                                <td className="px-6 py-3 font-semibold">{u.name}</td>
                                <td className="px-6 py-3 text-xs">{u.email}</td>
                                <td className="px-6 py-3 uppercase text-xs font-semibold">{u.role}</td>
                                <td className="px-6 py-3"><StatusBadge status={u.status} /></td>
                                <td className="px-6 py-3 flex flex-wrap gap-2">
                                    <select
                                        aria-label={`Role for ${u.email}`}
                                        value={u.role}
                                        onChange={(e) => update(u.id, e.target.value, u.status)}
                                        className="rounded-lg border border-[var(--oltag-border)] px-2 py-1 text-xs"
                                    >
                                        <option value="customer">Customer</option>
                                        <option value="support">Support</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            update(u.id, u.role, u.status === 'active' ? 'suspended' : 'active')
                                        }
                                        className="rounded-lg border border-[var(--oltag-border)] px-2.5 py-1 text-xs font-semibold hover:bg-slate-50"
                                    >
                                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
