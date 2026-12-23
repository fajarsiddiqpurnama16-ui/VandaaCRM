import { Head, useForm, usePage } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

const inputBase =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200';

export default function Login() {
    const { status } = usePage().props;
    const form = useForm({ email: '', password: '', remember: false });
    const [showPassword, setShowPassword] = useState(false);
    const [logoOk, setLogoOk] = useState(true);

    function submit(e: FormEvent) {
        e.preventDefault();
        form.post('/login', {
            onFinish: () => form.setData('password', ''),
        });
    }

    return (
        <div className="grid min-h-screen bg-slate-50 text-slate-900 lg:grid-cols-2">
            <Head title="Masuk · Vandaa" />

            <div className="hidden flex-col justify-between bg-gradient-to-br from-blue-600 via-blue-700 to-slate-900 p-12 text-white lg:flex">
                <span className="text-2xl font-bold tracking-tight">Vandaa</span>
                <div>
                    <h2 className="text-4xl font-bold leading-tight">
                        Semua pelanggan,
                        <br />
                        satu pusat kendali.
                    </h2>
                    <p className="mt-4 max-w-md text-blue-100">
                        Kelola data pelanggan, pantau status mereka, dan jaga hubungan tetap rapi dari satu dashboard.
                    </p>
                </div>
                <p className="text-sm text-blue-200">Vandaa CRM</p>
            </div>

            <div className="flex items-center justify-center p-6">
                <div className="w-full max-w-sm">
                    <div className="mb-8">
                        {logoOk ? (
                            <img
                                src="/vandaa-logo.png"
                                alt="Vandaa"
                                className="h-16 w-auto"
                                onError={() => setLogoOk(false)}
                            />
                        ) : (
                            <span className="text-3xl font-bold">Vandaa</span>
                        )}
                    </div>

                    <h1 className="text-2xl font-bold">Masuk ke akun</h1>
                    <p className="mt-1 text-slate-500">Gunakan email dan password yang terdaftar.</p>
                    {typeof status === 'string' && (
                        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{status}</p>
                    )}

                    <form onSubmit={submit} className="mt-8 space-y-5">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                            <input
                                type="email"
                                className={inputBase}
                                placeholder="nama@email.com"
                                autoComplete="username"
                                autoFocus
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                            />
                            {form.errors.email && <p className="mt-1 text-sm text-red-600">{form.errors.email}</p>}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className={`${inputBase} pr-24`}
                                    placeholder="Password"
                                    autoComplete="current-password"
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute inset-y-0 right-0 px-3 text-sm text-slate-500 hover:text-slate-700"
                                >
                                    {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                                </button>
                            </div>
                            {form.errors.password && (
                                <p className="mt-1 text-sm text-red-600">{form.errors.password}</p>
                            )}
                        </div>

                        <label className="flex items-center gap-2 text-sm text-slate-600">
                            <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-slate-300"
                                checked={form.data.remember}
                                onChange={(e) => form.setData('remember', e.target.checked)}
                            />
                            Ingat saya
                        </label>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {form.processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
