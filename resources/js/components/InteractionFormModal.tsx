import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { Modal } from './dialogs';
import { INTERACTION_TYPES } from '../constants/interactions';

type CustomerOption = {
    id: number;
    name: string;
};

type InteractionForm = {
    customer_id: number;
    type: string;
    note: string;
    follow_up_at: string;
};

export default function InteractionFormModal({
    customer,
    customers = [],
    onClose,
}: {
    customer?: CustomerOption;
    customers?: CustomerOption[];
    onClose: () => void;
}) {
    const form = useForm<InteractionForm>({
        customer_id: customer?.id ?? 0,
        type: 'telepon',
        note: '',
        follow_up_at: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/interactions', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    }

    const inputClass =
        'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';
    const primaryButton =
        'inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50';

    return (
        <Modal title="Tambah interaksi" onClose={onClose} escEnabled={!form.processing}>
            <form onSubmit={submit} className="space-y-4">
                {customer ? (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Pelanggan</p>
                        <p className="mt-1 text-sm font-medium text-slate-900">{customer.name}</p>
                    </div>
                ) : (
                    <div>
                        <label
                            htmlFor="interaction-customer"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            Pelanggan
                        </label>
                        <select
                            id="interaction-customer"
                            className={inputClass}
                            value={form.data.customer_id}
                            onChange={(event) => form.setData('customer_id', Number(event.target.value))}
                            required
                        >
                            <option value={0}>Pilih pelanggan</option>
                            {customers.map((option) => (
                                <option key={option.id} value={option.id}>
                                    {option.name}
                                </option>
                            ))}
                        </select>
                        {form.errors.customer_id && (
                            <p className="mt-1.5 text-sm text-red-600">{form.errors.customer_id}</p>
                        )}
                    </div>
                )}

                <div>
                    <label htmlFor="interaction-type" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Jenis interaksi
                    </label>
                    <select
                        id="interaction-type"
                        className={inputClass}
                        value={form.data.type}
                        onChange={(event) => form.setData('type', event.target.value)}
                    >
                        {INTERACTION_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                    {form.errors.type && <p className="mt-1.5 text-sm text-red-600">{form.errors.type}</p>}
                </div>

                <div>
                    <label htmlFor="interaction-note" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Catatan
                    </label>
                    <textarea
                        id="interaction-note"
                        className={inputClass}
                        rows={4}
                        maxLength={2000}
                        placeholder="Tulis hasil komunikasi dengan pelanggan..."
                        value={form.data.note}
                        onChange={(event) => form.setData('note', event.target.value)}
                    />
                    {form.errors.note && <p className="mt-1.5 text-sm text-red-600">{form.errors.note}</p>}
                </div>

                <div>
                    <label htmlFor="interaction-follow-up" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Tanggal follow-up <span className="font-normal text-slate-400">(opsional)</span>
                    </label>
                    <input
                        id="interaction-follow-up"
                        type="date"
                        className={inputClass}
                        value={form.data.follow_up_at}
                        onChange={(event) => form.setData('follow_up_at', event.target.value)}
                    />
                    {form.errors.follow_up_at && (
                        <p className="mt-1.5 text-sm text-red-600">{form.errors.follow_up_at}</p>
                    )}
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing || (!customer && customers.length === 0)}
                        className={primaryButton}
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan interaksi'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
