import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import PageLoader from './components/PageLoader';

if (typeof window !== 'undefined') {
    document.documentElement.dataset.theme = window.localStorage.getItem('vandaa-theme') === 'dark' ? 'dark' : 'light';
}

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
    withApp: (app) => (
        <>
            {app}
            <PageLoader />
        </>
    ),
});
