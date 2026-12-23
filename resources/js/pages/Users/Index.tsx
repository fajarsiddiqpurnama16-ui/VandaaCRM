import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import { ConfirmDialog, Modal } from '../../components/dialogs';
import PanelLayout from '../../layouts/PanelLayout';

type User = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'staff';
    status: 'aktif' | 'nonaktif';
    created_at: string;
};

type Paginated = {
    data: User[] | null;
    current_page: number;
    last_page: number;
    per_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

type ModalState = { mode: 'create' } | { mode: 'edit'; user: User } | null;
type ConfirmState = 'save-user' | 'reset-password' | { kind: 'disable'; user: User } | null;

const ROLES = [
    { value: 'admin', label: 'Admin' },
    { value: 'staff', label: 'Staf' },
];
const STATUSES = [
    { value: 'aktif', label: 'Aktif', badge: 'bg-emerald-100 text-emerald-700' },
    { value: 'nonaktif', label: 'Nonaktif', badge: 'bg-slate-200 text-slate-600' },
];
const inputStyle =
    'rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';
const inputBase = `w-full ${inputStyle}`;
const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50';
const smallBtn =
    'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50';

function roleBadge(role: string) {
    return role === 'admin' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-700';
}

function statusInfo(status: string) {
    return STATUSES.find((item) => item.value === status) ?? STATUSES[1];
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function pageWindow(current: number, last: number): (number | '...')[] {
    const wanted = new Set<number>([1, last, current - 1, current, current + 1]);
    const pages = Array.from(wanted)
        .filter((page) => page >= 1 && page <= last)
        .sort((a, b) => a - b);
    const result: (number | '...')[] = [];

    pages.forEach((page, index) => {
        if (index > 0 && page - pages[index - 1] > 1) result.push('...');
        result.push(page);
    });
    return result;
}

export default function Index({
    users,
    search,
    role,
    status,
}: {
    users: Paginated;
    search?: string;
    role?: string;
    status?: string;
}) {
    const list = users.data ?? [];
    const { current_page, last_page, total, from, to } = users;
    const form = useForm({ name: '', email: '', role: 'staff', password: '' });
    const resetForm = useForm({ password: '', password_confirmation: '' });
    const [modal, setModal] = useState<ModalState>(null);
    const [resetUser, setResetUser] = useState<User | null>(null);
    const [confirmation, setConfirmation] = useState<ConfirmState>(null);
    const [query, setQuery] = useState(search ?? '');
    const [roleFilter, setRoleFilter] = useState(role ?? '');
    const [statusFilter, setStatusFilter] = useState(status ?? '');
    const [statusErrors, setStatusErrors] = useState<Record<number, string>>({});
    const filtering = Boolean(search || role || status);

    function goToPage(page: number) {
        router.get(
            '/users',
            { search: search ?? '', role: role ?? '', status: status ?? '', page },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    useEffect(() => {
        if (list.length === 0 && current_page > 1) goToPage(Math.max(1, last_page));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [list.length, current_page, last_page]);

    function doSearch(e: FormEvent) {
        e.preventDefault();
        router.get(
            '/users',
            { search: query, role: roleFilter, status: statusFilter },
            { preserveState: true, replace: true },
        );
    }

    function resetSearch() {
        setQuery('');
        setRoleFilter('');
        setStatusFilter('');
        router.get('/users', {}, { preserveState: true, replace: true });
    }

    function openCreate() {
        form.reset();
        form.clearErrors();
        setModal({ mode: 'create' });
    }

    function openEdit(user: User) {
        form.clearErrors();
        form.setData({ name: user.name, email: user.email, role: user.role, password: '' });
        setModal({ mode: 'edit', user });
    }

    function closeUserModal() {
        setModal(null);
        setConfirmation(null);
    }

    function saveUser() {
        setConfirmation(null);
        if (modal?.mode === 'edit') {
            form.put(`/users/${modal.user.id}`, { onSuccess: closeUserModal });
        } else if (modal?.mode === 'create') {
            form.post('/users', {
                onSuccess: () => {
                    form.reset();
                    closeUserModal();
                },
            });
        }
    }

    function requestSaveUser(e: FormEvent) {
        e.preventDefault();
        const missingRequired =
            !form.data.name.trim() ||
            !form.data.email.trim() ||
            !form.data.role ||
            (modal?.mode === 'create' && !form.data.password);
        if (missingRequired) {
            saveUser();
            return;
        }
        setConfirmation('save-user');
    }

    function openReset(user: User) {
        resetForm.reset();
        resetForm.clearErrors();
        setResetUser(user);
    }

    function closeResetModal() {
        setResetUser(null);
        setConfirmation(null);
    }

    function saveResetPassword() {
        if (!resetUser) return;
        setConfirmation(null);
        resetForm.put(`/users/${resetUser.id}/password`, {
            onSuccess: () => {
                resetForm.reset();
                closeResetModal();
            },
        });
    }

    function requestResetPassword(e: FormEvent) {
        e.preventDefault();
        if (!resetForm.data.password || !resetForm.data.password_confirmation) {
            saveResetPassword();
            return;
        }
        setConfirmation('reset-password');
    }

    function updateStatus(user: User, nextStatus: 'aktif' | 'nonaktif') {
        setStatusErrors((errors) => ({ ...errors, [user.id]: '' }));
        router.put(
            `/users/${user.id}/status`,
            { status: nextStatus },
            {
                preserveScroll: true,
                onError: (errors) => {
                    if (errors.status) {
                        setStatusErrors((current) => ({ ...current, [user.id]: errors.status }));
                    }
                },
            },
        );
    }

    return (
        <PanelLayout title="Pengguna">
            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                    <button type="button" onClick={openCreate} className={primaryBtn}>
                        <svg
                            aria-hidden="true"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M19 8v6M22 11h-6" />
                        </svg>
                        Tambah pengguna
                    </button>
                    <p className="text-sm text-slate-500">Kelola akun, peran, dan status pengguna.</p>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <form onSubmit={doSearch} className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
                        <input
                            className={`${inputStyle} min-w-0 flex-1`}
                            placeholder="Cari nama atau email..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <select
                            className={`${inputStyle} min-w-[140px]`}
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="">Semua peran</option>
                            {ROLES.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        <select
                            className={`${inputStyle} min-w-[140px]`}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">Semua status</option>
                            {STATUSES.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        <button type="submit" className={primaryBtn}>
                            Cari
                        </button>
                        {filtering && (
                            <button
                                type="button"
                                onClick={resetSearch}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                            >
                                Reset
                            </button>
                        )}
                    </form>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Nama</th>
                                    <th className="px-4 py-3 font-medium">Email</th>
                                    <th className="px-4 py-3 font-medium">Peran</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Dibuat</th>
                                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {list.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                                            {filtering
                                                ? 'Tidak ada pengguna yang cocok dengan pencarian.'
                                                : 'Belum ada pengguna. Klik "Tambah pengguna" untuk mulai.'}
                                        </td>
                                    </tr>
                                ) : (
                                    list.map((user) => (
                                        <tr key={user.id} className="transition hover:bg-slate-50/70">
                                            <td className="px-4 py-3 font-medium text-slate-900">{user.name}</td>
                                            <td className="px-4 py-3 text-slate-600">{user.email}</td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${roleBadge(user.role)}`}
                                                >
                                                    {user.role === 'admin' ? 'Admin' : 'Staf'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusInfo(user.status).badge}`}
                                                >
                                                    {statusInfo(user.status).label}
                                                </span>
                                                {statusErrors[user.id] && (
                                                    <p className="mt-1 text-xs text-red-600">{statusErrors[user.id]}</p>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                                                {formatDate(user.created_at)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(user)}
                                                        className={smallBtn}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openReset(user)}
                                                        className={smallBtn}
                                                    >
                                                        Atur ulang password
                                                    </button>
                                                    {user.status === 'aktif' ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setConfirmation({ kind: 'disable', user })}
                                                            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                                                        >
                                                            Nonaktifkan
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() => updateStatus(user, 'aktif')}
                                                            className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
                                                        >
                                                            Aktifkan
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
                        <span>
                            {total === 0
                                ? '0 pengguna'
                                : `Menampilkan ${from ?? 1}–${to ?? list.length} dari ${total} pengguna`}
                        </span>
                        {last_page > 1 && (
                            <nav className="flex items-center gap-1">
                                <button
                                    type="button"
                                    disabled={current_page <= 1}
                                    onClick={() => goToPage(current_page - 1)}
                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Sebelumnya
                                </button>
                                {pageWindow(current_page, last_page).map((page, index) =>
                                    page === '...' ? (
                                        <span key={`gap-${index}`} className="px-2">
                                            …
                                        </span>
                                    ) : (
                                        <button
                                            key={page}
                                            type="button"
                                            onClick={() => goToPage(page)}
                                            className={`min-w-9 rounded-lg border px-3 py-1.5 text-sm transition ${
                                                page === current_page
                                                    ? 'border-slate-900 bg-slate-900 text-white'
                                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ),
                                )}
                                <button
                                    type="button"
                                    disabled={current_page >= last_page}
                                    onClick={() => goToPage(current_page + 1)}
                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Berikutnya
                                </button>
                            </nav>
                        )}
                    </div>
                </div>
            </div>

            {modal && (
                <Modal
                    title={modal.mode === 'edit' ? 'Edit pengguna' : 'Tambah pengguna'}
                    onClose={closeUserModal}
                    escEnabled={confirmation === null}
                >
                    <form onSubmit={requestSaveUser} className="space-y-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Nama</label>
                            <input
                                className={inputBase}
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                autoFocus
                            />
                            {form.errors.name && <p className="mt-1.5 text-xs text-red-600">{form.errors.name}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                            <input
                                type="email"
                                className={inputBase}
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                            />
                            {form.errors.email && <p className="mt-1.5 text-xs text-red-600">{form.errors.email}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Peran</label>
                            <select
                                className={inputBase}
                                value={form.data.role}
                                onChange={(e) => form.setData('role', e.target.value)}
                            >
                                {ROLES.map((item) => (
                                    <option key={item.value} value={item.value}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>
                            {form.errors.role && <p className="mt-1.5 text-xs text-red-600">{form.errors.role}</p>}
                        </div>
                        {modal.mode === 'create' && (
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Password awal</label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    className={inputBase}
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                />
                                {form.errors.password && (
                                    <p className="mt-1.5 text-xs text-red-600">{form.errors.password}</p>
                                )}
                            </div>
                        )}
                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                            <button type="button" onClick={closeUserModal} className={smallBtn}>
                                Batal
                            </button>
                            <button type="submit" disabled={form.processing} className={primaryBtn}>
                                {form.processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {resetUser && (
                <Modal
                    title={`Atur ulang password · ${resetUser.name}`}
                    onClose={closeResetModal}
                    escEnabled={confirmation === null}
                >
                    <form onSubmit={requestResetPassword} className="space-y-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password baru</label>
                            <input
                                type="password"
                                autoComplete="new-password"
                                className={inputBase}
                                value={resetForm.data.password}
                                onChange={(e) => resetForm.setData('password', e.target.value)}
                            />
                            {resetForm.errors.password && (
                                <p className="mt-1.5 text-xs text-red-600">{resetForm.errors.password}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Konfirmasi password baru
                            </label>
                            <input
                                type="password"
                                autoComplete="new-password"
                                className={inputBase}
                                value={resetForm.data.password_confirmation}
                                onChange={(e) => resetForm.setData('password_confirmation', e.target.value)}
                            />
                            {resetForm.errors.password_confirmation && (
                                <p className="mt-1.5 text-xs text-red-600">{resetForm.errors.password_confirmation}</p>
                            )}
                        </div>
                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                            <button type="button" onClick={closeResetModal} className={smallBtn}>
                                Batal
                            </button>
                            <button type="submit" disabled={resetForm.processing} className={primaryBtn}>
                                {resetForm.processing ? 'Menyimpan...' : 'Atur ulang password'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {confirmation === 'save-user' && (
                <ConfirmDialog
                    title="Simpan data?"
                    message="Perubahan data pengguna akan disimpan."
                    variant="neutral"
                    confirmLabel="Simpan data"
                    onYes={saveUser}
                    onNo={() => setConfirmation(null)}
                />
            )}
            {confirmation === 'reset-password' && (
                <ConfirmDialog
                    title="Simpan data?"
                    message="Password pengguna akan diperbarui."
                    variant="neutral"
                    confirmLabel="Simpan data"
                    onYes={saveResetPassword}
                    onNo={() => setConfirmation(null)}
                />
            )}
            {confirmation && typeof confirmation === 'object' && (
                <ConfirmDialog
                    title="Nonaktifkan pengguna?"
                    message={`Pengguna ${confirmation.user.name} tidak dapat masuk selama statusnya nonaktif.`}
                    variant="danger"
                    confirmLabel="Nonaktifkan"
                    onYes={() => {
                        const { user } = confirmation;
                        setConfirmation(null);
                        updateStatus(user, 'nonaktif');
                    }}
                    onNo={() => setConfirmation(null)}
                />
            )}
        </PanelLayout>
    );
}
