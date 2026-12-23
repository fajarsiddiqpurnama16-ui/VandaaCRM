import { Head, useForm, usePage } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import { ConfirmDialog } from '../../components/dialogs';
import PanelLayout from '../../layouts/PanelLayout';

type User = {
    name: string;
    email: string;
    role: 'admin' | 'staff';
};

type Confirmation = 'profile' | 'password' | null;

const inputStyle =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';
const primaryBtn =
    'inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50';

export default function Edit() {
    const page = usePage();
    const user = (page.props as { auth?: { user?: User | null } }).auth?.user;
    const toast = typeof page.flash.toast === 'string' ? page.flash.toast : null;
    const profile = useForm({ name: user?.name ?? '' });
    const password = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [confirmation, setConfirmation] = useState<Confirmation>(null);

    function saveProfile() {
        setConfirmation(null);
        profile.put('/profile', { preserveScroll: true });
    }

    function requestProfileSave(e: FormEvent) {
        e.preventDefault();
        if (!profile.data.name.trim()) {
            saveProfile();
            return;
        }
        setConfirmation('profile');
    }

    function savePassword() {
        setConfirmation(null);
        password.put('/profile/password', {
            preserveScroll: true,
            onSuccess: () => password.reset(),
        });
    }

    function requestPasswordSave(e: FormEvent) {
        e.preventDefault();
        if (!password.data.current_password || !password.data.password || !password.data.password_confirmation) {
            savePassword();
            return;
        }
        setConfirmation('password');
    }

    return (
        <PanelLayout title="Profil">
            <Head title="Profil · Vandaa" />
            <div className="mx-auto max-w-3xl space-y-5">
                {toast && (
                    <p
                        role="status"
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                    >
                        {toast}
                    </p>
                )}

                <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 px-5 py-4">
                        <h2 className="font-semibold text-slate-900">Informasi akun</h2>
                    </div>
                    <form onSubmit={requestProfileSave} className="space-y-4 p-5">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Nama</label>
                            <input
                                className={inputStyle}
                                value={profile.data.name}
                                onChange={(e) => profile.setData('name', e.target.value)}
                                autoComplete="name"
                            />
                            {profile.errors.name && (
                                <p className="mt-1.5 text-xs text-red-600">{profile.errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                            <input className={inputStyle} value={user?.email ?? ''} readOnly />
                        </div>

                        <div>
                            <span className="mb-1.5 block text-sm font-medium text-slate-700">Peran</span>
                            <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                    user?.role === 'admin'
                                        ? 'bg-violet-100 text-violet-700'
                                        : 'bg-slate-100 text-slate-700'
                                }`}
                            >
                                {user?.role === 'admin' ? 'Admin' : 'Staf'}
                            </span>
                        </div>

                        <div className="flex justify-end border-t border-slate-100 pt-4">
                            <button type="submit" disabled={profile.processing} className={primaryBtn}>
                                {profile.processing ? 'Menyimpan...' : 'Simpan nama'}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 px-5 py-4">
                        <h2 className="font-semibold text-slate-900">Ganti password</h2>
                    </div>
                    <form onSubmit={requestPasswordSave} className="space-y-4 p-5">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password lama</label>
                            <input
                                type="password"
                                autoComplete="current-password"
                                className={inputStyle}
                                value={password.data.current_password}
                                onChange={(e) => password.setData('current_password', e.target.value)}
                            />
                            {password.errors.current_password && (
                                <p className="mt-1.5 text-xs text-red-600">{password.errors.current_password}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password baru</label>
                            <input
                                type="password"
                                autoComplete="new-password"
                                className={inputStyle}
                                value={password.data.password}
                                onChange={(e) => password.setData('password', e.target.value)}
                            />
                            {password.errors.password && (
                                <p className="mt-1.5 text-xs text-red-600">{password.errors.password}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Konfirmasi password baru
                            </label>
                            <input
                                type="password"
                                autoComplete="new-password"
                                className={inputStyle}
                                value={password.data.password_confirmation}
                                onChange={(e) => password.setData('password_confirmation', e.target.value)}
                            />
                            {password.errors.password_confirmation && (
                                <p className="mt-1.5 text-xs text-red-600">{password.errors.password_confirmation}</p>
                            )}
                        </div>

                        <div className="flex justify-end border-t border-slate-100 pt-4">
                            <button type="submit" disabled={password.processing} className={primaryBtn}>
                                {password.processing ? 'Menyimpan...' : 'Ganti password'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>

            {confirmation && (
                <ConfirmDialog
                    title="Simpan data?"
                    message={
                        confirmation === 'profile'
                            ? 'Perubahan nama akun akan disimpan.'
                            : 'Password akun akan diperbarui.'
                    }
                    variant="neutral"
                    confirmLabel="Simpan data"
                    onYes={confirmation === 'profile' ? saveProfile : savePassword}
                    onNo={() => setConfirmation(null)}
                />
            )}
        </PanelLayout>
    );
}
