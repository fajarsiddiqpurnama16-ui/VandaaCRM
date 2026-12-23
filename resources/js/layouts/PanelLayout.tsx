import { Head, Link, router, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useState } from 'react';

function Icon({ children }: { children: ReactNode }) {
    return (
        <svg
            width="20"
            height="20"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {children}
        </svg>
    );
}

const MENU = [
    {
        label: 'Dashboard',
        href: '/dashboard',
        icon: (
            <Icon>
                <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />
            </Icon>
        ),
    },
    {
        label: 'Pelanggan',
        href: '/customers',
        icon: (
            <Icon>
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </Icon>
        ),
    },
    {
        label: 'Pengguna',
        href: '/users',
        icon: (
            <Icon>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M19 8v6M22 11h-6" />
            </Icon>
        ),
    },
    {
        label: 'Interaksi',
        href: '/interactions',
        icon: (
            <Icon>
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </Icon>
        ),
    },
];

function Logo() {
    const [ok, setOk] = useState(true);
    return ok ? (
        <img src="/vandaa-logo.png" alt="Vandaa" className="h-20 w-auto" onError={() => setOk(false)} />
    ) : (
        <span className="text-2xl font-bold text-slate-900">Vandaa</span>
    );
}

export default function PanelLayout({ title, children }: { title: string; children: ReactNode }) {
    const page = usePage();
    const url = page.url;
    const user = (
        page.props as {
            auth?: { user?: { name: string; email: string; role: string } | null };
        }
    ).auth?.user;
    const [open, setOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        setDarkMode(document.documentElement.dataset.theme === 'dark');
    }, []);

    function toggleTheme() {
        const nextDarkMode = !darkMode;
        setDarkMode(nextDarkMode);
        document.documentElement.dataset.theme = nextDarkMode ? 'dark' : 'light';
        window.localStorage.setItem('vandaa-theme', nextDarkMode ? 'dark' : 'light');
    }

    const sidebar = (
        <div className="flex h-full flex-col">
            <div className="flex h-24 items-center border-b border-slate-200 px-6">
                <Logo />
            </div>
            <nav className="flex-1 space-y-1 p-4">
                {MENU.filter((item) => item.label !== 'Pengguna' || user?.role === 'admin').map((item) => {
                    const active = item.href ? url.startsWith(item.href) : false;

                    if (!item.href) {
                        return (
                            <div
                                key={item.label}
                                className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-slate-400"
                            >
                                {item.icon}
                                <span className="flex-1">{item.label}</span>
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">Segera</span>
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2 font-medium ${
                                active ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            {item.icon}
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
            <div className="space-y-2 border-t border-slate-200 p-4">
                {user && (
                    <Link href="/profile" className="block rounded-lg px-3 py-2 transition hover:bg-slate-50">
                        <div className="truncate text-sm font-medium text-slate-900">{user.name}</div>
                        <div className="truncate text-xs text-slate-500">{user.email}</div>
                    </Link>
                )}
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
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
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                    </svg>
                    Keluar
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <Head title={`${title} · Vandaa`} />

            <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white lg:block">
                {sidebar}
            </aside>

            {open && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
                    <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">{sidebar}</aside>
                </div>
            )}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 flex h-24 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        aria-label="Buka menu"
                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                    >
                        <Icon>
                            <path d="M3 6h18M3 12h18M3 18h18" />
                        </Icon>
                    </button>
                    <h1 className="text-lg font-semibold">{title}</h1>
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                        aria-pressed={darkMode}
                        title={darkMode ? 'Mode terang' : 'Mode gelap'}
                        className="ml-auto inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            {darkMode ? (
                                <>
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                                </>
                            ) : (
                                <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
                            )}
                        </svg>
                        <span className="hidden sm:inline">{darkMode ? 'Mode terang' : 'Mode gelap'}</span>
                    </button>
                </header>

                <main className="p-4 sm:p-6">{children}</main>
            </div>
        </div>
    );
}
