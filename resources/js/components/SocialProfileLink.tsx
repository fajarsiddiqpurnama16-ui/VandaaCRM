type SocialPlatform = 'facebook' | 'instagram' | 'tiktok';

const platformNames: Record<SocialPlatform, string> = {
    facebook: 'Facebook',
    instagram: 'Instagram',
    tiktok: 'TikTok',
};

function isSocialPlatform(platform: string): platform is SocialPlatform {
    return Object.prototype.hasOwnProperty.call(platformNames, platform);
}

export default function SocialProfileLink({
    platform,
    url,
    className = '',
}: {
    platform: string | null | undefined;
    url: string | null | undefined;
    className?: string;
}) {
    if (!platform || !url || !url.startsWith('https://') || !isSocialPlatform(platform)) {
        return null;
    }

    const name = platformNames[platform];

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka profil ${name}`}
            title={`Profil ${name}`}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white transition hover:bg-slate-50 ${
                platform === 'facebook'
                    ? 'text-blue-700'
                    : platform === 'instagram'
                      ? 'text-fuchsia-700'
                      : 'text-slate-900'
            } ${className}`}
        >
            {platform === 'facebook' ? (
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5H17V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.5v3h2.8v8h3.2Z" />
                </svg>
            ) : platform === 'instagram' ? (
                <svg
                    aria-hidden="true"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
                </svg>
            ) : (
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16.6 3c.3 2.5 1.7 4 4.4 4.2v3.2a9 9 0 0 1-4.4-1.3v6.3a6.4 6.4 0 1 1-6.4-6.4c.4 0 .8 0 1.2.1v3.4a3.2 3.2 0 1 0 2 3V3h3.2Z" />
                </svg>
            )}
        </a>
    );
}
