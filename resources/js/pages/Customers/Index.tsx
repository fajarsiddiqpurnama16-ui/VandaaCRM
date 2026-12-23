import { router, useForm, usePage } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import { ConfirmDialog, Modal } from '../../components/dialogs';
import InteractionFormModal from '../../components/InteractionFormModal';
import SocialProfileLink from '../../components/SocialProfileLink';
import WhatsAppLink from '../../components/WhatsAppLink';
import PanelLayout from '../../layouts/PanelLayout';

// ======================================================
// TYPES
// ======================================================

type Customer = {
    id: number;
    name: string;
    phone: string;
    email: string;
    status: string;
    business_name: string | null;
    address: string | null;
    source: string | null;
    notes: string | null;
    social_platform: string | null;
    social_profile: string | null;
    created_at: string;
};

type Paginated = {
    data: Customer[] | null;
    current_page: number;
    last_page: number;
    per_page: number;
    from: number | null;
    to: number | null;
    total: number;
};

type FormData = {
    name: string;
    phone: string;
    email: string;
    status: string;
    business_name: string;
    address: string;
    source: string;
    notes: string;
    social_platform: string;
    social_profile: string;
};

type ModalState =
    | { mode: 'create' }
    | { mode: 'edit'; customer: Customer }
    | { mode: 'view'; customer: Customer }
    | null;

type ConfirmState = { kind: 'save' } | { kind: 'delete'; customer: Customer } | null;

// ======================================================
// CONSTANTS
// ======================================================

const STATUSES = [
    { value: 'prospek', label: 'Prospek', badge: 'bg-sky-100 text-sky-700' },
    { value: 'aktif', label: 'Aktif', badge: 'bg-emerald-100 text-emerald-700' },
    { value: 'nonaktif', label: 'Tidak aktif', badge: 'bg-slate-200 text-slate-600' },
];

const SOCIAL_PLATFORMS = [
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
];

const inputStyle =
    'rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

const inputBase = `w-full ${inputStyle}`;
const primaryBtn = `inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50`;

// ======================================================
// HELPERS
// ======================================================

function statusInfo(value: string) {
    return STATUSES.find((s) => s.value === value) ?? STATUSES[0];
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
        .filter((p) => p >= 1 && p <= last)
        .sort((a, b) => a - b);

    const result: (number | '...')[] = [];

    pages.forEach((p, i) => {
        if (i > 0 && p - pages[i - 1] > 1) {
            result.push('...');
        }

        result.push(p);
    });

    return result;
}

// ======================================================
// MAIN PAGE
// ======================================================

export default function Index({
    customers,
    search,
    status,
}: {
    customers: Paginated;
    search?: string;
    status?: string;
}) {
    const list = customers.data ?? [];

    const { current_page, last_page, total, from, to } = customers;
    const userRole = (usePage().props as { auth?: { user?: { role: string } | null } }).auth?.user?.role;

    const form = useForm<FormData>({
        name: '',
        phone: '',
        email: '',
        status: 'prospek',
        business_name: '',
        address: '',
        source: '',
        notes: '',
        social_platform: '',
        social_profile: '',
    });

    const [modal, setModal] = useState<ModalState>(null);
    const [interactionCustomer, setInteractionCustomer] = useState<Customer | null>(null);
    const [confirmState, setConfirmState] = useState<ConfirmState>(null);
    const [query, setQuery] = useState(search ?? '');
    const [statusFilter, setStatusFilter] = useState(status ?? '');

    const filtering = Boolean(search || status);

    // ====================================================
    // PAGINATION
    // ====================================================

    function goToPage(page: number) {
        router.get(
            '/customers',
            { search: search ?? '', status: status ?? '', page },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    // Kembali ke halaman sebelumnya jika halaman terakhir kosong.
    useEffect(() => {
        if (list.length === 0 && current_page > 1) {
            goToPage(Math.max(1, last_page));
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [list.length, current_page, last_page]);

    // ====================================================
    // SEARCH & FILTER
    // ====================================================

    function doSearch(e: FormEvent) {
        e.preventDefault();

        router.get('/customers', { search: query, status: statusFilter }, { preserveState: true, replace: true });
    }

    function resetSearch() {
        setQuery('');
        setStatusFilter('');

        router.get('/customers', {}, { preserveState: true, replace: true });
    }

    // ====================================================
    // OPEN & CLOSE MODAL
    // ====================================================

    function openCreate() {
        form.reset();
        form.clearErrors();

        setModal({ mode: 'create' });
    }

    function openEdit(c: Customer) {
        form.clearErrors();

        form.setData({
            name: c.name,
            phone: c.phone,
            email: c.email,
            status: c.status,
            business_name: c.business_name ?? '',
            address: c.address ?? '',
            source: c.source ?? '',
            notes: c.notes ?? '',
            social_platform: c.social_platform ?? '',
            social_profile: c.social_profile ?? '',
        });

        setModal({ mode: 'edit', customer: c });
    }

    function openDetail(c: Customer) {
        setModal({ mode: 'view', customer: c });
    }

    function closeModal() {
        setModal(null);
    }

    // ====================================================
    // SAVE DATA
    // ====================================================

    function doSave() {
        setConfirmState(null);

        if (modal?.mode === 'edit') {
            form.put(`/customers/${modal.customer.id}`, {
                onSuccess: closeModal,
            });
        } else if (modal?.mode === 'create') {
            form.post('/customers', {
                onSuccess: () => {
                    form.reset();
                    closeModal();
                },
            });
        }
    }

    function requestSave(e: FormEvent) {
        e.preventDefault();

        // Kirim langsung agar validasi server tampil jika kolom wajib belum diisi.
        if (!form.data.name.trim() || !form.data.phone.trim()) {
            doSave();
            return;
        }

        setConfirmState({ kind: 'save' });
    }

    // ====================================================
    // DELETE DATA
    // ====================================================

    function requestDelete(c: Customer) {
        setConfirmState({ kind: 'delete', customer: c });
    }

    function doDelete() {
        if (confirmState?.kind !== 'delete') return;

        const c = confirmState.customer;

        setConfirmState(null);

        router.delete(`/customers/${c.id}`, { preserveScroll: true });
    }

    // ====================================================
    // RENDER
    // ====================================================

    return (
        <PanelLayout title="Pelanggan">
            <div className="space-y-4">
                {/* PAGE HEADER */}
                <div className="flex flex-wrap items-center gap-4">
                    <button type="button" onClick={openCreate} className={primaryBtn}>
                        <svg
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
                        Tambah pelanggan
                    </button>

                    <p className="text-sm text-slate-500">Kelola data pelanggan dan status mereka.</p>
                </div>

                {/* CUSTOMER TABLE */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    {/* SEARCH & FILTER */}
                    <form onSubmit={doSearch} className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
                        <input
                            className={`${inputStyle} min-w-0 flex-1`}
                            placeholder="Cari nama pelanggan..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />

                        <select
                            className={`${inputStyle} min-w-[150px]`}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">Semua status</option>

                            {STATUSES.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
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

                    {/* TABLE */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Nama</th>
                                    <th className="px-4 py-3 font-medium">Kontak</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Dibuat</th>
                                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {list.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                                            {filtering
                                                ? 'Tidak ada pelanggan yang cocok dengan pencarian.'
                                                : 'Belum ada pelanggan. Klik "Tambah pelanggan" untuk mulai.'}
                                        </td>
                                    </tr>
                                ) : (
                                    list.map((c) => (
                                        <tr key={c.id} className="transition hover:bg-slate-50/70">
                                            {/* NAME */}
                                            <td className="px-4 py-3 font-medium text-slate-900">
                                                <button
                                                    type="button"
                                                    onClick={() => openDetail(c)}
                                                    className="hover:text-blue-600 hover:underline"
                                                >
                                                    {c.name}
                                                </button>
                                            </td>

                                            {/* CONTACT */}
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1.5">
                                                    {c.phone && (
                                                        <>
                                                            <WhatsAppLink
                                                                phone={c.phone}
                                                                iconOnly
                                                                className="h-9 w-9 justify-center rounded-lg border border-emerald-200 bg-white"
                                                            />
                                                            <a
                                                                href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}
                                                                aria-label={`Telepon ${c.name}`}
                                                                title="Telepon"
                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"
                                                            >
                                                                <svg
                                                                    aria-hidden="true"
                                                                    width="17"
                                                                    height="17"
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    strokeWidth="1.8"
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                >
                                                                    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 8.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z" />
                                                                </svg>
                                                            </a>
                                                        </>
                                                    )}
                                                    {c.email && (
                                                        <a
                                                            href={`mailto:${encodeURIComponent(c.email)}`}
                                                            aria-label={`Email ${c.name}`}
                                                            title="Email"
                                                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"
                                                        >
                                                            <svg
                                                                aria-hidden="true"
                                                                width="17"
                                                                height="17"
                                                                viewBox="0 0 24 24"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                strokeWidth="1.8"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                            >
                                                                <rect x="3" y="5" width="18" height="14" rx="2" />
                                                                <path d="m3 7 9 6 9-6" />
                                                            </svg>
                                                        </a>
                                                    )}
                                                    <SocialProfileLink
                                                        platform={c.social_platform}
                                                        url={c.social_profile}
                                                    />
                                                    {!c.phone && !c.email && !c.social_profile && (
                                                        <span className="text-slate-400">—</span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* STATUS */}
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                                        statusInfo(c.status).badge
                                                    }`}
                                                >
                                                    {statusInfo(c.status).label}
                                                </span>
                                            </td>

                                            {/* CREATED DATE */}
                                            <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                                                {formatDate(c.created_at)}
                                            </td>

                                            {/* ACTIONS */}
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(c)}
                                                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => openDetail(c)}
                                                        aria-label={`Lihat detail ${c.name}`}
                                                        title="Lihat detail"
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-white text-blue-600 transition hover:bg-blue-50"
                                                    >
                                                        <svg
                                                            aria-hidden="true"
                                                            width="16"
                                                            height="16"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        >
                                                            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                                                            <circle cx="12" cy="12" r="3" />
                                                        </svg>
                                                    </button>

                                                    {userRole === 'admin' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => requestDelete(c)}
                                                            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                                                        >
                                                            Hapus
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

                    {/* PAGINATION */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
                        <span>
                            {total === 0
                                ? '0 pelanggan'
                                : `Menampilkan ${from ?? 1}–${to ?? list.length} dari ${total} pelanggan`}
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

                                {pageWindow(current_page, last_page).map((p, i) =>
                                    p === '...' ? (
                                        <span key={`gap-${i}`} className="px-2">
                                            …
                                        </span>
                                    ) : (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => goToPage(p)}
                                            className={`min-w-9 rounded-lg border px-3 py-1.5 text-sm transition ${
                                                p === current_page
                                                    ? 'border-slate-900 bg-slate-900 text-white'
                                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                            }`}
                                        >
                                            {p}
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

            {/* ==================================================
          CREATE / EDIT FORM MODAL
      ================================================== */}

            {modal && modal.mode !== 'view' && (
                <Modal
                    title={modal.mode === 'edit' ? 'Edit pelanggan' : 'Tambah pelanggan'}
                    onClose={closeModal}
                    escEnabled={confirmState === null}
                >
                    <form onSubmit={requestSave} className="space-y-4">
                        {/* NAME */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Nama</label>

                            <input
                                className={inputBase}
                                placeholder="Nama pelanggan"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                autoFocus
                            />

                            {form.errors.name && <p className="mt-1.5 text-xs text-red-600">{form.errors.name}</p>}
                        </div>

                        {/* PHONE & EMAIL */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Nomor HP</label>

                                <input
                                    className={inputBase}
                                    placeholder="08xxxxxxxxxx"
                                    value={form.data.phone}
                                    onChange={(e) => form.setData('phone', e.target.value)}
                                />

                                {form.errors.phone && (
                                    <p className="mt-1.5 text-xs text-red-600">{form.errors.phone}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Email <span className="font-normal text-slate-400">(opsional)</span>
                                </label>

                                <input
                                    className={inputBase}
                                    placeholder="nama@email.com"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                />

                                {form.errors.email && (
                                    <p className="mt-1.5 text-xs text-red-600">{form.errors.email}</p>
                                )}
                            </div>
                        </div>

                        {/* STATUS */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>

                            <select
                                className={inputBase}
                                value={form.data.status}
                                onChange={(e) => form.setData('status', e.target.value)}
                            >
                                {STATUSES.map((s) => (
                                    <option key={s.value} value={s.value}>
                                        {s.label}
                                    </option>
                                ))}
                            </select>

                            {form.errors.status && <p className="mt-1.5 text-xs text-red-600">{form.errors.status}</p>}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Nama usaha (opsional)
                                </label>
                                <input
                                    className={inputBase}
                                    value={form.data.business_name}
                                    onChange={(e) => form.setData('business_name', e.target.value)}
                                />
                                {form.errors.business_name && (
                                    <p className="mt-1.5 text-xs text-red-600">{form.errors.business_name}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Sumber pelanggan (opsional)
                                </label>
                                <input
                                    className={inputBase}
                                    placeholder="Contoh: Instagram, referensi"
                                    value={form.data.source}
                                    onChange={(e) => form.setData('source', e.target.value)}
                                />
                                {form.errors.source && (
                                    <p className="mt-1.5 text-xs text-red-600">{form.errors.source}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Alamat (opsional)</label>
                            <textarea
                                className={inputBase}
                                rows={2}
                                value={form.data.address}
                                onChange={(e) => form.setData('address', e.target.value)}
                            />
                            {form.errors.address && (
                                <p className="mt-1.5 text-xs text-red-600">{form.errors.address}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Keterangan (opsional)
                            </label>
                            <textarea
                                className={inputBase}
                                rows={3}
                                value={form.data.notes}
                                onChange={(e) => form.setData('notes', e.target.value)}
                            />
                            {form.errors.notes && <p className="mt-1.5 text-xs text-red-600">{form.errors.notes}</p>}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Profil sosial (opsional)
                            </label>
                            <select
                                className={inputBase}
                                value={form.data.social_platform}
                                onChange={(e) =>
                                    form.setData({
                                        ...form.data,
                                        social_platform: e.target.value,
                                        social_profile: '',
                                    })
                                }
                            >
                                <option value="">Tidak ada profil sosial</option>
                                {SOCIAL_PLATFORMS.map((platform) => (
                                    <option key={platform.value} value={platform.value}>
                                        {platform.label}
                                    </option>
                                ))}
                            </select>
                            {form.errors.social_platform && (
                                <p className="mt-1.5 text-xs text-red-600">{form.errors.social_platform}</p>
                            )}
                            {form.data.social_platform && (
                                <div className="mt-3">
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        URL profil{' '}
                                        {
                                            SOCIAL_PLATFORMS.find(
                                                (platform) => platform.value === form.data.social_platform,
                                            )?.label
                                        }
                                    </label>
                                    <input
                                        type="url"
                                        className={inputBase}
                                        placeholder="https://..."
                                        value={form.data.social_profile}
                                        onChange={(e) => form.setData('social_profile', e.target.value)}
                                    />
                                    {form.errors.social_profile && (
                                        <p className="mt-1.5 text-xs text-red-600">{form.errors.social_profile}</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* FORM ACTIONS */}
                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                                Batal
                            </button>

                            <button type="submit" disabled={form.processing} className={primaryBtn}>
                                {form.processing
                                    ? 'Menyimpan...'
                                    : modal.mode === 'edit'
                                      ? 'Simpan perubahan'
                                      : 'Simpan'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {modal?.mode === 'view' && (
                <Modal title="Detail pelanggan" onClose={closeModal} escEnabled={!interactionCustomer}>
                    <div className="space-y-5">
                        <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-lg font-semibold text-blue-700">
                                {modal.customer.name
                                    .trim()
                                    .split(/\s+/)
                                    .slice(0, 2)
                                    .map((part) => part[0]?.toUpperCase())
                                    .join('')}
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    Nama pelanggan
                                </p>
                                <p className="mt-1 break-words text-base font-semibold text-slate-900">
                                    {modal.customer.name}
                                </p>
                            </div>
                        </div>

                        <dl className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl border border-slate-200 p-4">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Nomor HP</dt>
                                <dd className="mt-2 font-medium text-slate-900">
                                    <WhatsAppLink phone={modal.customer.phone} />
                                </dd>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-4">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</dt>
                                <dd className="mt-2 break-all font-medium text-slate-900">
                                    {modal.customer.email || 'Belum ada email'}
                                </dd>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-4 sm:col-span-2">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Status</dt>
                                <dd>
                                    <span
                                        className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusInfo(modal.customer.status).badge}`}
                                    >
                                        {statusInfo(modal.customer.status).label}
                                    </span>
                                </dd>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-4">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    Nama usaha
                                </dt>
                                <dd className="mt-2 font-medium text-slate-900">
                                    {modal.customer.business_name || '—'}
                                </dd>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-4">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    Sumber pelanggan
                                </dt>
                                <dd className="mt-2 font-medium text-slate-900">{modal.customer.source || '—'}</dd>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-4 sm:col-span-2">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Alamat</dt>
                                <dd className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                                    {modal.customer.address || '—'}
                                </dd>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-4 sm:col-span-2">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    Keterangan
                                </dt>
                                <dd className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                                    {modal.customer.notes || '—'}
                                </dd>
                            </div>
                            <div className="rounded-xl border border-slate-200 p-4 sm:col-span-2">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    Profil sosial
                                </dt>
                                <dd className="mt-2 flex items-center gap-2">
                                    <SocialProfileLink
                                        platform={modal.customer.social_platform}
                                        url={modal.customer.social_profile}
                                    />
                                    <span className="break-all text-sm text-slate-700">
                                        {modal.customer.social_profile || '—'}
                                    </span>
                                </dd>
                            </div>
                        </dl>

                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                                Tutup
                            </button>
                            <button
                                type="button"
                                onClick={() => setInteractionCustomer(modal.customer)}
                                className={primaryBtn}
                            >
                                Tambah interaksi
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {interactionCustomer && (
                <InteractionFormModal customer={interactionCustomer} onClose={() => setInteractionCustomer(null)} />
            )}

            {/* ==================================================
          SAVE CONFIRMATION
      ================================================== */}

            {confirmState?.kind === 'save' && (
                <ConfirmDialog
                    title={modal?.mode === 'edit' ? 'Simpan perubahan?' : 'Simpan data?'}
                    message={
                        modal?.mode === 'edit'
                            ? 'Perubahan data akan diterapkan pada pelanggan ini.'
                            : 'Pastikan informasi pelanggan sudah benar sebelum disimpan.'
                    }
                    variant="neutral"
                    confirmLabel={modal?.mode === 'edit' ? 'Simpan perubahan' : 'Simpan data'}
                    onYes={doSave}
                    onNo={() => setConfirmState(null)}
                />
            )}

            {/* ==================================================
          DELETE CONFIRMATION
      ================================================== */}

            {confirmState?.kind === 'delete' && (
                <ConfirmDialog
                    title="Hapus pelanggan?"
                    message="Data pelanggan ini akan dihapus secara permanen dan tindakan ini tidak dapat dibatalkan."
                    variant="danger"
                    confirmLabel="Hapus data"
                    onYes={doDelete}
                    onNo={() => setConfirmState(null)}
                />
            )}
        </PanelLayout>
    );
}
