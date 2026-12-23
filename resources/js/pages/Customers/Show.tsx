import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

import InteractionFormModal from '../../components/InteractionFormModal';
import { INTERACTION_TYPES } from '../../constants/interactions';
import SocialProfileLink from '../../components/SocialProfileLink';
import WhatsAppLink from '../../components/WhatsAppLink';
import PanelLayout from '../../layouts/PanelLayout';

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

type Interaction = {
    id: number;
    type: string;
    note: string;
    follow_up_at: string | null;
    follow_up_completed_at: string | null;
    created_at: string;
};

const STATUSES = [
    { value: 'prospek', label: 'Prospek', badge: 'bg-sky-100 text-sky-700' },
    { value: 'aktif', label: 'Aktif', badge: 'bg-emerald-100 text-emerald-700' },
    { value: 'nonaktif', label: 'Tidak aktif', badge: 'bg-slate-200 text-slate-600' },
];

const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50';

function statusInfo(value: string) {
    return STATUSES.find((status) => status.value === value) ?? STATUSES[0];
}

function typeInfo(value: string) {
    return INTERACTION_TYPES.find((type) => type.value === value) ?? INTERACTION_TYPES[INTERACTION_TYPES.length - 1];
}

function initials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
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

function formatDateOnly(value: string) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function Show({ customer, interactions }: { customer: Customer; interactions: Interaction[] | null }) {
    const list = interactions ?? [];
    const status = statusInfo(customer.status);
    const [addingInteraction, setAddingInteraction] = useState(false);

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

    return (
        <PanelLayout title="Detail pelanggan">
            <div className="mx-auto max-w-6xl space-y-5">
                <Link
                    href="/customers"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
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
                        <path d="m15 18-6-6 6-6" />
                        <path d="M20 12H9" />
                    </svg>
                    Kembali ke daftar pelanggan
                </Link>

                <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-sm sm:p-8">
                    <div
                        aria-hidden="true"
                        className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl"
                    />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-2xl font-semibold tracking-wide text-white shadow-inner">
                            {initials(customer.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
                                Profil pelanggan
                            </p>
                            <h2 className="mt-1 break-words text-2xl font-semibold sm:text-3xl">{customer.name}</h2>
                            <p className="mt-2 text-sm text-slate-300">ID pelanggan #{customer.id}</p>
                        </div>
                        <span
                            className={`inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium ${status.badge}`}
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {status.label}
                        </span>
                    </div>
                </section>

                <div className="grid gap-5 lg:grid-cols-3">
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
                        <div className="mb-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                                Data pelanggan
                            </p>
                            <h3 className="mt-1 text-lg font-semibold text-slate-900">Informasi kontak</h3>
                        </div>

                        <dl className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-xl bg-slate-50 p-4">
                                <dt className="text-sm text-slate-500">Nomor telepon</dt>
                                <dd className="mt-2 font-medium text-slate-900">
                                    <WhatsAppLink phone={customer.phone} />
                                </dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <dt className="text-sm text-slate-500">Alamat email</dt>
                                <dd className="mt-2 break-all font-medium text-slate-900">
                                    {customer.email || 'Belum ada email'}
                                </dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <dt className="text-sm text-slate-500">Nama usaha</dt>
                                <dd className="mt-2 font-medium text-slate-900">
                                    {customer.business_name || 'Belum diisi'}
                                </dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <dt className="text-sm text-slate-500">Sumber pelanggan</dt>
                                <dd className="mt-2 font-medium text-slate-900">{customer.source || 'Belum diisi'}</dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <dt className="text-sm text-slate-500">Alamat</dt>
                                <dd className="mt-2 whitespace-pre-wrap text-sm text-slate-900">
                                    {customer.address || 'Belum diisi'}
                                </dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4">
                                <dt className="text-sm text-slate-500">Profil sosial</dt>
                                <dd className="mt-2 flex items-center gap-2">
                                    <SocialProfileLink
                                        platform={customer.social_platform}
                                        url={customer.social_profile}
                                    />
                                    <span className="break-all text-sm text-slate-900">
                                        {customer.social_profile || 'Belum diisi'}
                                    </span>
                                </dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                                <dt className="text-sm text-slate-500">Keterangan</dt>
                                <dd className="mt-2 whitespace-pre-wrap text-sm text-slate-900">
                                    {customer.notes || 'Belum diisi'}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Ringkasan</p>
                        <h3 className="mt-1 text-lg font-semibold text-slate-900">Status akun</h3>

                        <div className="mt-5 flex items-start gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <svg
                                    aria-hidden="true"
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="3" y="5" width="18" height="16" rx="2" />
                                    <path d="M16 3v4M8 3v4M3 11h18" />
                                </svg>
                            </span>
                            <div>
                                <p className="text-sm text-slate-500">Terdaftar sejak</p>
                                <p className="mt-1 font-medium text-slate-900">{formatDate(customer.created_at)}</p>
                            </div>
                        </div>
                        <div className="mt-5 border-t border-slate-100 pt-4">
                            <p className="text-sm text-slate-500">Status saat ini</p>
                            <span
                                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${status.badge}`}
                            >
                                {status.label}
                            </span>
                        </div>
                    </section>
                </div>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Aktivitas</p>
                            <h3 className="mt-1 text-lg font-semibold text-slate-900">Riwayat interaksi</h3>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
                                {list.length} catatan
                            </span>
                            <button type="button" onClick={() => setAddingInteraction(true)} className={primaryBtn}>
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
                                    <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                                </svg>
                                Tambah interaksi
                            </button>
                        </div>
                    </div>

                    {list.length === 0 ? (
                        <div className="px-5 py-12 text-center sm:px-6">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                <svg
                                    aria-hidden="true"
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                                </svg>
                            </div>
                            <p className="mt-3 font-medium text-slate-700">Belum ada riwayat interaksi</p>
                            <p className="mt-1 text-sm text-slate-500">
                                Catatan komunikasi pelanggan akan muncul di sini.
                            </p>
                        </div>
                    ) : (
                        <ul className="px-5 py-5 sm:px-6">
                            {list.map((item) => (
                                <li
                                    key={item.id}
                                    className="relative border-l border-slate-200 pb-6 pl-7 last:border-transparent last:pb-0"
                                >
                                    <span className="absolute -left-[7px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-500 ring-2 ring-blue-100" />
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${typeInfo(item.type).badge}`}
                                        >
                                            {typeInfo(item.type).label}
                                        </span>
                                        <time className="text-xs text-slate-400">
                                            {formatDateTime(item.created_at)}
                                        </time>
                                        {item.follow_up_at && (
                                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                                                Follow-up {formatDateOnly(item.follow_up_at)}
                                            </span>
                                        )}
                                        {item.follow_up_completed_at && (
                                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                                Selesai
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                                        {item.note}
                                    </p>
                                    {item.follow_up_at && !item.follow_up_completed_at && (
                                        <button
                                            type="button"
                                            onClick={() => markFollowUpComplete(item)}
                                            className="mt-2 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
                                        >
                                            Tandai selesai
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            {addingInteraction && (
                <InteractionFormModal customer={customer} onClose={() => setAddingInteraction(false)} />
            )}
        </PanelLayout>
    );
}
