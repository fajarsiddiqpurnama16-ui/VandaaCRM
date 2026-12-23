import { Link, router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import { ConfirmDialog, Modal } from '../../components/dialogs';
import InteractionFormModal from '../../components/InteractionFormModal';
import { INTERACTION_TYPES } from '../../constants/interactions';
import SocialProfileLink from '../../components/SocialProfileLink';
import WhatsAppLink from '../../components/WhatsAppLink';
import PanelLayout from '../../layouts/PanelLayout';

// ======================================================
// TYPES
// ======================================================

type Interaction = {
    id: number;
    customer_id: number;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    customer_social_platform: string | null;
    customer_social_profile: string | null;
    type: string;
    note: string;
    follow_up_at: string | null;
    follow_up_completed_at: string | null;
    created_at: string;
};

type CustomerOption = {
    id: number;
    name: string;
};

type Paginated = {
    data: Interaction[] | null;
    current_page: number;
    last_page: number;
    per_page: number;
    from: number;
    to: number;
    total: number;
};

// ======================================================
// CONSTANTS & HELPERS
// ======================================================

const inputStyle =
    'rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50';

function typeInfo(value: string) {
    return INTERACTION_TYPES.find((type) => type.value === value) ?? INTERACTION_TYPES[INTERACTION_TYPES.length - 1];
}

function formatDateTime(value: string) {
    return new Date(value).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatDate(value: string) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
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
// PAGE
// ======================================================

export default function Index({
    interactions,
    customers,
    search,
    kind,
}: {
    interactions: Paginated;
    customers: CustomerOption[];
    search?: string;
    kind?: string;
}) {
    const list = interactions.data ?? [];
    const { current_page, last_page, total, from, to } = interactions;

    const [query, setQuery] = useState(search ?? '');
    const [kindFilter, setKindFilter] = useState(kind ?? '');
    const [adding, setAdding] = useState(false);
    const [viewing, setViewing] = useState<Interaction | null>(null);
    const [editing, setEditing] = useState<Interaction | null>(null);
    const [deleting, setDeleting] = useState<Interaction | null>(null);
    const editForm = useForm({ type: '', note: '', follow_up_at: '' });

    const filtering = Boolean(search || kind);

    function goToPage(page: number) {
        router.get(
            '/interactions',
            { search: search ?? '', type: kind ?? '', page },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function doSearch(e: FormEvent) {
        e.preventDefault();

        router.get('/interactions', { search: query, type: kindFilter }, { preserveState: true, replace: true });
    }

    function resetSearch() {
        setQuery('');
        setKindFilter('');

        router.get('/interactions', {}, { preserveState: true, replace: true });
    }

    function doDelete() {
        if (!deleting) return;

        const id = deleting.id;
        setDeleting(null);

        router.delete(`/interactions/${id}`, { preserveScroll: true });
    }

    function markFollowUpComplete(item: Interaction) {
        router.put(
            `/interactions/${item.id}`,
            {
                type: item.type,
                note: item.note,
                follow_up_at: item.follow_up_at,
                follow_up_completed: true,
            },
            { preserveScroll: true },
        );
    }

    function openEdit(item: Interaction) {
        editForm.setData({
            type: item.type,
            note: item.note,
            follow_up_at: item.follow_up_at ?? '',
        });
        editForm.clearErrors();
        setEditing(item);
    }

    function saveEdit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editing) return;

        editForm.put(`/interactions/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    }

    return (
        <PanelLayout title="Interaksi">
            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                    <button
                        type="button"
                        onClick={() => setAdding(true)}
                        disabled={customers.length === 0}
                        className={primaryBtn}
                    >
                        <svg
                            aria-hidden="true"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                        </svg>
                        Tambah interaksi
                    </button>
                    <p className="text-sm text-slate-500">Semua catatan interaksi dari seluruh pelanggan.</p>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    {/* SEARCH & FILTER */}
                    <form onSubmit={doSearch} className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
                        <input
                            className={`${inputStyle} min-w-0 flex-1`}
                            placeholder="Cari isi catatan atau nama pelanggan..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />

                        <select
                            className={`${inputStyle} min-w-[170px]`}
                            value={kindFilter}
                            onChange={(e) => setKindFilter(e.target.value)}
                        >
                            <option value="">Semua jenis</option>

                            {INTERACTION_TYPES.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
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
                                    <th className="px-4 py-3 font-medium">Waktu</th>
                                    <th className="px-4 py-3 font-medium">Pelanggan</th>
                                    <th className="px-4 py-3 font-medium">Jenis</th>
                                    <th className="px-4 py-3 font-medium">Catatan</th>
                                    <th className="px-4 py-3 font-medium">Follow-up</th>
                                    <th className="px-4 py-3 font-medium">Kontak</th>
                                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {list.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                                            {filtering
                                                ? 'Tidak ada catatan yang cocok dengan pencarian.'
                                                : 'Belum ada catatan interaksi.'}
                                        </td>
                                    </tr>
                                ) : (
                                    list.map((item) => (
                                        <tr key={item.id} className="align-top transition hover:bg-slate-50/70">
                                            <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                                                {formatDateTime(item.created_at)}
                                            </td>

                                            <td className="px-4 py-3 font-medium text-slate-900">
                                                <Link
                                                    href={`/customers/${item.customer_id}`}
                                                    className="hover:text-blue-600 hover:underline"
                                                >
                                                    {item.customer_name || 'Pelanggan dihapus'}
                                                </Link>
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${typeInfo(item.type).badge}`}
                                                >
                                                    {typeInfo(item.type).label}
                                                </span>
                                            </td>

                                            <td className="max-w-md px-4 py-3">
                                                <p className="line-clamp-2 text-slate-700" title={item.note}>
                                                    {item.note}
                                                </p>
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3">
                                                {item.follow_up_at ? (
                                                    <div className="space-y-1.5">
                                                        <p className="text-xs text-slate-700">
                                                            {formatDate(item.follow_up_at)}
                                                        </p>
                                                        {item.follow_up_completed_at ? (
                                                            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                                                Selesai
                                                            </span>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => markFollowUpComplete(item)}
                                                                className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
                                                            >
                                                                Tandai selesai
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400">—</span>
                                                )}
                                            </td>

                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1.5">
                                                    {item.customer_phone && (
                                                        <>
                                                            <WhatsAppLink
                                                                phone={item.customer_phone}
                                                                iconOnly
                                                                className="h-9 w-9 justify-center rounded-lg border border-emerald-200 bg-white"
                                                            />
                                                            <a
                                                                href={`tel:${item.customer_phone.replace(/[^\d+]/g, '')}`}
                                                                aria-label={`Telepon ${item.customer_name}`}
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
                                                    {item.customer_email && (
                                                        <a
                                                            href={`mailto:${encodeURIComponent(item.customer_email)}`}
                                                            aria-label={`Email ${item.customer_name}`}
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
                                                        platform={item.customer_social_platform}
                                                        url={item.customer_social_profile}
                                                    />
                                                    {!item.customer_phone &&
                                                        !item.customer_email &&
                                                        !item.customer_social_profile && (
                                                            <span className="text-slate-400">—</span>
                                                        )}
                                                </div>
                                            </td>

                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setViewing(item)}
                                                        aria-label="Lihat detail interaksi"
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
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(item)}
                                                        aria-label="Edit interaksi"
                                                        title="Edit"
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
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
                                                            <path d="m15 5 4 4M4 20l4.5-1 11-11a2.1 2.1 0 0 0-4-4l-11 11L4 20Z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleting(item)}
                                                        aria-label="Hapus interaksi"
                                                        title="Hapus"
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition hover:bg-red-50"
                                                    >
                                                        <svg
                                                            aria-hidden="true"
                                                            width="16"
                                                            height="16"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="1.8"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        >
                                                            <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                                                        </svg>
                                                    </button>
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
                        <span>{total === 0 ? '0 catatan' : `Menampilkan ${from}–${to} dari ${total} catatan`}</span>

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

            {adding && <InteractionFormModal customers={customers} onClose={() => setAdding(false)} />}

            {viewing && (
                <Modal title="Detail interaksi" onClose={() => setViewing(null)} escEnabled>
                    <div className="space-y-4">
                        <dl className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl bg-slate-50 p-4">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    Pelanggan
                                </dt>
                                <dd className="mt-1 font-medium text-slate-900">
                                    {viewing.customer_name || 'Pelanggan dihapus'}
                                </dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                    Jenis interaksi
                                </dt>
                                <dd>
                                    <span
                                        className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${typeInfo(viewing.type).badge}`}
                                    >
                                        {typeInfo(viewing.type).label}
                                    </span>
                                </dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Waktu</dt>
                                <dd className="mt-1 text-sm text-slate-700">{formatDateTime(viewing.created_at)}</dd>
                            </div>
                            {viewing.follow_up_at && (
                                <div className="rounded-xl bg-amber-50 p-4 sm:col-span-2">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-amber-700">
                                        Tanggal follow-up
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium text-amber-900">
                                        {formatDate(viewing.follow_up_at)}
                                    </dd>
                                    {viewing.follow_up_completed_at && (
                                        <dd className="mt-1 text-xs font-medium text-emerald-700">Sudah selesai</dd>
                                    )}
                                </div>
                            )}
                        </dl>
                        <div className="rounded-xl border border-slate-200 p-4">
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Catatan</p>
                            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                                {viewing.note}
                            </p>
                        </div>
                        <div className="flex justify-end border-t border-slate-100 pt-4">
                            <button
                                type="button"
                                onClick={() => setViewing(null)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {editing && (
                <Modal title="Edit interaksi" onClose={() => setEditing(null)} escEnabled={!editForm.processing}>
                    <form onSubmit={saveEdit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="edit-interaction-type"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Jenis interaksi
                            </label>
                            <select
                                id="edit-interaction-type"
                                className={`${inputStyle} w-full`}
                                value={editForm.data.type}
                                onChange={(event) => editForm.setData('type', event.target.value)}
                            >
                                {INTERACTION_TYPES.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                            {editForm.errors.type && (
                                <p className="mt-1.5 text-sm text-red-600">{editForm.errors.type}</p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="edit-interaction-note"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Catatan
                            </label>
                            <textarea
                                id="edit-interaction-note"
                                className={`${inputStyle} w-full`}
                                rows={5}
                                maxLength={2000}
                                value={editForm.data.note}
                                onChange={(event) => editForm.setData('note', event.target.value)}
                            />
                            {editForm.errors.note && (
                                <p className="mt-1.5 text-sm text-red-600">{editForm.errors.note}</p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="edit-interaction-follow-up"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Tanggal follow-up <span className="font-normal text-slate-400">(opsional)</span>
                            </label>
                            <input
                                id="edit-interaction-follow-up"
                                type="date"
                                className={`${inputStyle} w-full`}
                                value={editForm.data.follow_up_at}
                                onChange={(event) => editForm.setData('follow_up_at', event.target.value)}
                            />
                            {editForm.errors.follow_up_at && (
                                <p className="mt-1.5 text-sm text-red-600">{editForm.errors.follow_up_at}</p>
                            )}
                        </div>
                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                                Batal
                            </button>
                            <button type="submit" disabled={editForm.processing} className={primaryBtn}>
                                {editForm.processing ? 'Menyimpan...' : 'Simpan perubahan'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {deleting && (
                <ConfirmDialog
                    title="Hapus catatan?"
                    message="Catatan ini akan dihapus secara permanen dan tindakan ini tidak dapat dibatalkan."
                    variant="danger"
                    confirmLabel="Hapus data"
                    onYes={doDelete}
                    onNo={() => setDeleting(null)}
                />
            )}
        </PanelLayout>
    );
}
