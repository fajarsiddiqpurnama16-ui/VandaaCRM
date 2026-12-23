import { Link } from '@inertiajs/react';
import { type ReactNode } from 'react';

import WhatsAppLink from '../components/WhatsAppLink';
import PanelLayout from '../layouts/PanelLayout';

// ======================================================
// TYPES
// ======================================================

type Stats = {
    customers: number;
    new_this_month: number;
    new_last_month: number;
    interactions_30d: number;
    interactions_prev_30d: number;
    needs_follow_up: number;
    never_contacted: number;
    follow_ups_today: number;
    follow_ups_overdue: number;
};

type StatusRow = { status: string; total: number };
type Week = { start: string; total: number };

type AttentionItem = {
    id: number;
    name: string;
    phone: string;
    status: string;
    last_contact: string | null;
    days_since: number | null;
};

type RecentItem = {
    id: number;
    customer_id: number;
    customer_name: string;
    type: string;
    note: string;
    created_at: string;
};

// ======================================================
// CONSTANTS & HELPERS
// ======================================================

const STATUS_META: Record<string, { label: string; dot: string; badge: string }> = {
    prospek: { label: 'Prospek', dot: 'bg-sky-500', badge: 'bg-sky-100 text-sky-700' },
    aktif: { label: 'Aktif', dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700' },
    nonaktif: { label: 'Tidak aktif', dot: 'bg-slate-400', badge: 'bg-slate-200 text-slate-600' },
};

const TYPE_LABEL: Record<string, string> = {
    telepon: 'Telepon',
    chat: 'Chat',
    bertemu: 'Bertemu',
    email: 'Email',
    lainnya: 'Lainnya',
};

function statusMeta(value: string) {
    return STATUS_META[value] ?? STATUS_META.prospek;
}

function shortDate(value: string) {
    return new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function timeAgo(value: string) {
    const diff = Date.now() - new Date(value).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Baru saja';
    if (minutes < 60) return `${minutes} menit lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Kemarin';
    if (days < 7) return `${days} hari lalu`;
    return shortDate(value);
}

// ======================================================
// SMALL COMPONENTS
// ======================================================

function Card({
    title,
    description,
    aside,
    children,
    className = '',
}: {
    title: string;
    description?: string;
    aside?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={`rounded-xl border border-slate-200 bg-white ${className}`}>
            <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
                <div>
                    <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
                    {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
                </div>
                {aside && <div className="shrink-0 text-xs text-slate-500">{aside}</div>}
            </header>
            <div className="p-5">{children}</div>
        </section>
    );
}

function Kpi({ label, value, children }: { label: string; value: number; children: ReactNode }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">
                {value.toLocaleString('id-ID')}
            </p>
            <div className="mt-2 text-xs">{children}</div>
        </div>
    );
}

function Delta({ current, previous, versus }: { current: number; previous: number; versus: string }) {
    if (current === 0 && previous === 0) {
        return <span className="text-slate-400">Belum ada data pembanding</span>;
    }

    const diff = current - previous;

    if (diff === 0) {
        return <span className="text-slate-500">Sama dengan {versus}</span>;
    }

    return (
        <span className="text-slate-500">
            <span className={`font-medium ${diff > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {diff > 0 ? '+' : '−'}
                {Math.abs(diff)}
            </span>{' '}
            dibanding {versus}
        </span>
    );
}

function WeeklyChart({ data }: { data: Week[] }) {
    const peak = Math.max(...data.map((d) => d.total), 0);
    const top = peak <= 4 ? 4 : Math.ceil(peak / 4) * 4;
    const ticks = [0, top / 4, top / 2, (top * 3) / 4, top];

    return (
        <div className="flex gap-3">
            <div className="relative h-48 w-6 shrink-0">
                {ticks.map((t) => (
                    <span
                        key={t}
                        style={{ bottom: `${(t / top) * 100}%` }}
                        className="absolute right-0 translate-y-1/2 text-xs tabular-nums text-slate-400"
                    >
                        {t}
                    </span>
                ))}
            </div>

            <div className="min-w-0 flex-1">
                <div className="relative h-48">
                    {ticks.map((t) => (
                        <div
                            key={t}
                            style={{ bottom: `${(t / top) * 100}%` }}
                            className="absolute inset-x-0 border-t border-slate-100"
                        />
                    ))}

                    <div className="absolute inset-0 flex items-end gap-3 px-1">
                        {data.map((d) => (
                            <div
                                key={d.start}
                                className="flex h-full flex-1 items-end justify-center"
                                title={`Minggu ${shortDate(d.start)}: ${d.total} interaksi`}
                            >
                                <div
                                    className="relative w-full max-w-10 rounded-t bg-blue-600"
                                    style={{
                                        height: `${(d.total / top) * 100}%`,
                                        minHeight: d.total > 0 ? 3 : 0,
                                    }}
                                >
                                    {d.total > 0 && (
                                        <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-medium tabular-nums text-slate-600">
                                            {d.total}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-2 flex gap-3 px-1">
                    {data.map((d) => (
                        <span key={d.start} className="flex-1 text-center text-xs text-slate-500">
                            {shortDate(d.start)}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

function StatusBreakdown({ rows }: { rows: StatusRow[] }) {
    const total = rows.reduce((sum, r) => sum + r.total, 0);

    if (total === 0) {
        return <p className="py-6 text-center text-sm text-slate-500">Belum ada pelanggan.</p>;
    }

    return (
        <div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">
                {rows
                    .filter((r) => r.total > 0)
                    .map((r) => (
                        <div
                            key={r.status}
                            className={statusMeta(r.status).dot}
                            style={{ width: `${(r.total / total) * 100}%` }}
                        />
                    ))}
            </div>

            <ul className="mt-5 space-y-3">
                {rows.map((r) => (
                    <li key={r.status} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-slate-600">
                            <span className={`h-2.5 w-2.5 rounded-full ${statusMeta(r.status).dot}`} />
                            {statusMeta(r.status).label}
                        </span>
                        <span className="tabular-nums text-slate-900">
                            <span className="font-medium">{r.total}</span>
                            <span className="ml-2 inline-block w-10 text-right text-slate-400">
                                {Math.round((r.total / total) * 100)}%
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

// ======================================================
// PAGE
// ======================================================

export default function Dashboard({
    stats,
    by_status,
    weekly,
    attention,
    recent,
    follow_up_days,
}: {
    stats: Stats;
    by_status: StatusRow[] | null;
    weekly: Week[] | null;
    attention: AttentionItem[] | null;
    recent: RecentItem[] | null;
    follow_up_days: number;
}) {
    const statusRows = by_status ?? [];
    const weeks = weekly ?? [];
    const attentionList = attention ?? [];
    const recentList = recent ?? [];

    const today = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return (
        <PanelLayout title="Dashboard">
            <div className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm text-slate-500">Ringkasan hubungan dengan pelanggan</p>
                    <p className="text-sm text-slate-400">{today}</p>
                </div>

                {/* KPI */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <Kpi label="Total pelanggan" value={stats.customers}>
                        <span className="text-slate-500">
                            {statusRows.find((r) => r.status === 'aktif')?.total ?? 0} aktif ·{' '}
                            {statusRows.find((r) => r.status === 'prospek')?.total ?? 0} prospek
                        </span>
                    </Kpi>

                    <Kpi label="Pelanggan baru bulan ini" value={stats.new_this_month}>
                        <Delta current={stats.new_this_month} previous={stats.new_last_month} versus="bulan lalu" />
                    </Kpi>

                    <Kpi label="Interaksi 30 hari terakhir" value={stats.interactions_30d}>
                        <Delta
                            current={stats.interactions_30d}
                            previous={stats.interactions_prev_30d}
                            versus="30 hari sebelumnya"
                        />
                    </Kpi>

                    <Kpi label="Perlu tindak lanjut" value={stats.needs_follow_up}>
                        {stats.needs_follow_up === 0 ? (
                            <span className="text-slate-500">Semua sudah dihubungi</span>
                        ) : (
                            <span className="text-slate-500">{stats.never_contacted} belum pernah dihubungi</span>
                        )}
                    </Kpi>

                    <Kpi label="Follow-up hari ini" value={stats.follow_ups_today}>
                        <span className="text-slate-500">Belum ditandai selesai</span>
                    </Kpi>

                    <Kpi label="Follow-up terlambat" value={stats.follow_ups_overdue}>
                        <span className="text-slate-500">Tanggal follow-up sudah lewat</span>
                    </Kpi>
                </div>

                {/* CHART + STATUS */}
                <div className="grid gap-6 lg:grid-cols-3">
                    <Card
                        title="Aktivitas interaksi"
                        description="Jumlah catatan interaksi per minggu, 8 minggu terakhir"
                        className="lg:col-span-2"
                    >
                        <WeeklyChart data={weeks} />
                    </Card>

                    <Card title="Komposisi status" description="Sebaran seluruh pelanggan">
                        <StatusBreakdown rows={statusRows} />
                    </Card>
                </div>

                {/* ATTENTION + RECENT */}
                <div className="grid gap-6 lg:grid-cols-2">
                    <Card
                        title="Perlu tindak lanjut"
                        description={`Prospek dan pelanggan aktif tanpa kontak lebih dari ${follow_up_days} hari`}
                        aside={stats.needs_follow_up > 0 ? `${stats.needs_follow_up} pelanggan` : undefined}
                    >
                        {attentionList.length === 0 ? (
                            <p className="py-6 text-center text-sm text-slate-500">
                                Tidak ada pelanggan yang perlu dihubungi saat ini.
                            </p>
                        ) : (
                            <ul className="-my-3 divide-y divide-slate-100">
                                {attentionList.map((c) => (
                                    <li key={c.id} className="flex items-center justify-between gap-4 py-3">
                                        <div className="min-w-0">
                                            <Link
                                                href={`/customers/${c.id}`}
                                                className="block truncate text-sm font-medium text-slate-900 hover:text-blue-600"
                                            >
                                                {c.name}
                                            </Link>
                                            <p className="mt-0.5 text-xs">
                                                <WhatsAppLink phone={c.phone} />
                                            </p>
                                        </div>

                                        <div className="shrink-0 text-right">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta(c.status).badge}`}
                                            >
                                                {statusMeta(c.status).label}
                                            </span>
                                            <p
                                                className={`mt-1 text-xs ${
                                                    c.days_since === null
                                                        ? 'font-medium text-amber-700'
                                                        : 'text-slate-500'
                                                }`}
                                            >
                                                {c.days_since === null
                                                    ? 'Belum pernah dihubungi'
                                                    : `${c.days_since} hari lalu`}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {stats.needs_follow_up > attentionList.length && (
                            <Link
                                href="/customers"
                                className="mt-4 inline-block text-xs font-medium text-blue-600 hover:underline"
                            >
                                Lihat semua pelanggan
                            </Link>
                        )}
                    </Card>

                    <Card title="Aktivitas terbaru" description="Catatan interaksi terakhir dari seluruh pelanggan">
                        {recentList.length === 0 ? (
                            <p className="py-6 text-center text-sm text-slate-500">Belum ada catatan interaksi.</p>
                        ) : (
                            <ul className="-my-3 divide-y divide-slate-100">
                                {recentList.map((item) => (
                                    <li key={item.id} className="py-3">
                                        <div className="flex items-baseline justify-between gap-4">
                                            <p className="min-w-0 truncate text-sm">
                                                <Link
                                                    href={`/customers/${item.customer_id}`}
                                                    className="font-medium text-slate-900 hover:text-blue-600"
                                                >
                                                    {item.customer_name || 'Pelanggan'}
                                                </Link>
                                                <span className="ml-2 text-xs text-slate-400">
                                                    {TYPE_LABEL[item.type] ?? 'Lainnya'}
                                                </span>
                                            </p>
                                            <span className="shrink-0 text-xs text-slate-400">
                                                {timeAgo(item.created_at)}
                                            </span>
                                        </div>
                                        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.note}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>
                </div>
            </div>
        </PanelLayout>
    );
}
