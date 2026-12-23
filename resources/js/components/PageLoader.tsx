import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export const SHOW_DELAY_MS = 0;
export const MIN_VISIBLE_MS = 400;

const FADE_DURATION_MS = 250;

export default function PageLoader() {
    const [active, setActive] = useState(false);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let showTimer: ReturnType<typeof setTimeout> | undefined;
        let hideTimer: ReturnType<typeof setTimeout> | undefined;
        let removeTimer: ReturnType<typeof setTimeout> | undefined;
        let shownAt: number | null = null;

        const clearTimer = (timer: ReturnType<typeof setTimeout> | undefined) => {
            if (timer !== undefined) clearTimeout(timer);
        };

        const start = () => {
            clearTimer(showTimer);
            clearTimer(hideTimer);
            clearTimer(removeTimer);
            setActive(true);

            if (shownAt !== null) {
                setVisible(true);
                return;
            }

            const show = () => {
                shownAt = Date.now();
                setVisible(true);
            };

            if (SHOW_DELAY_MS === 0) {
                show();
            } else {
                showTimer = setTimeout(show, SHOW_DELAY_MS);
            }
        };

        const finish = () => {
            clearTimer(showTimer);

            if (shownAt === null) {
                setActive(false);
                return;
            }

            const remaining = Math.max(0, MIN_VISIBLE_MS - (Date.now() - shownAt));
            hideTimer = setTimeout(() => {
                shownAt = null;
                setVisible(false);
                removeTimer = setTimeout(() => setActive(false), FADE_DURATION_MS);
            }, remaining);
        };

        const stopListeningForStart = router.on('start', start);
        const stopListeningForFinish = router.on('finish', finish);

        const startupLoader = document.getElementById('page-loader-startup');
        let startupHideTimer: ReturnType<typeof setTimeout> | undefined;
        let startupRemoveTimer: ReturnType<typeof setTimeout> | undefined;

        if (startupLoader) {
            const startedAt = Number(startupLoader.dataset.startedAt);
            const elapsed = Number.isFinite(startedAt) ? performance.now() - startedAt : 0;
            const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);

            startupHideTimer = setTimeout(() => {
                startupLoader.classList.add('page-loader-hidden');
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    startupLoader.remove();
                    return;
                }
                startupRemoveTimer = setTimeout(() => startupLoader.remove(), FADE_DURATION_MS);
            }, remaining);
        }

        return () => {
            stopListeningForStart();
            stopListeningForFinish();
            clearTimer(showTimer);
            clearTimer(hideTimer);
            clearTimer(removeTimer);
            clearTimer(startupHideTimer);
            clearTimer(startupRemoveTimer);
        };
    }, []);

    if (!active) return null;

    return (
        <div
            className={`page-loader-overlay${visible ? '' : ' page-loader-hidden'}`}
            role="status"
            aria-label="Memuat halaman"
        >
            <img className="page-loader-image" src="/vandaa-logo.png" alt="" />
        </div>
    );
}
