import { type ReactNode, useEffect } from 'react';

// ======================================================
// MODAL FORM
// ======================================================

export function Modal({
    title,
    onClose,
    escEnabled,
    children,
}: {
    title: string;
    onClose: () => void;
    escEnabled: boolean;
    children: ReactNode;
}) {
    useEffect(() => {
        if (!escEnabled) return;

        function onKey(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                onClose();
            }
        }

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, escEnabled]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]" onClick={onClose} />

            <div className="relative max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="px-6 py-5">{children}</div>
            </div>
        </div>
    );
}

// ======================================================
// CONFIRMATION DIALOG
// ======================================================

export function ConfirmDialog({
    title,
    message,
    variant = 'neutral',
    confirmLabel,
    onYes,
    onNo,
}: {
    title: string;
    message: string;
    variant?: 'neutral' | 'danger';
    confirmLabel?: string;
    onYes: () => void;
    onNo: () => void;
}) {
    const isDanger = variant === 'danger';

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                onNo();
            }
        }

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [onNo]);

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="presentation">
            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[3px]" onClick={onNo} />

            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                aria-describedby="confirm-message"
                className="relative w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl shadow-slate-900/10"
            >
                <button
                    type="button"
                    onClick={onNo}
                    aria-label="Tutup"
                    className="absolute right-5 top-5 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                    >
                        <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                </button>

                <div
                    className={`mb-5 flex h-14 w-14 items-center justify-center rounded-full ${
                        isDanger ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-700'
                    }`}
                >
                    {isDanger ? (
                        <svg
                            width="25"
                            height="25"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                        </svg>
                    ) : (
                        <svg
                            width="25"
                            height="25"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="m15 5 4 4M4 20l4.5-1 11-11a2.1 2.1 0 0 0-4-4l-11 11L4 20Z" />
                        </svg>
                    )}
                </div>

                <h3 id="confirm-title" className="text-xl font-semibold tracking-tight text-slate-900">
                    {title}
                </h3>

                <p id="confirm-message" className="mt-2 text-sm leading-6 text-slate-500">
                    {message}
                </p>

                <div className="mt-7 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onNo}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                        Batal
                    </button>

                    <button
                        type="button"
                        onClick={onYes}
                        autoFocus
                        className={`rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-sm transition ${
                            isDanger ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-900 hover:bg-slate-800'
                        }`}
                    >
                        {confirmLabel ?? (isDanger ? 'Hapus data' : 'Simpan perubahan')}
                    </button>
                </div>
            </div>
        </div>
    );
}
