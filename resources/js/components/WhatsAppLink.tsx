type WhatsAppLinkProps = {
    phone: string;
    className?: string;
    iconOnly?: boolean;
};

function whatsappNumber(phone: string) {
    const digits = phone.replace(/\D/g, '');

    if (!digits) return '';
    return digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
}

export default function WhatsAppLink({ phone, className = '', iconOnly = false }: WhatsAppLinkProps) {
    const number = whatsappNumber(phone);

    if (!number) {
        return <span className={className}>{phone}</span>;
    }

    return (
        <a
            href={`https://wa.me/${number}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Hubungi ${phone} via WhatsApp`}
            title="Hubungi via WhatsApp"
            className={`inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 ${className}`}
        >
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" className="shrink-0">
                <circle cx="12" cy="12" r="11" fill="currentColor" />
                <path
                    d="M7.2 6.8a1.7 1.7 0 0 1 2.5.1l1 1.5a1.7 1.7 0 0 1-.2 2l-.7.8a10 10 0 0 0 3 3l.8-.7a1.7 1.7 0 0 1 2-.2l1.5 1a1.7 1.7 0 0 1 .1 2.5l-.6.7a2.8 2.8 0 0 1-2.8.8 14.6 14.6 0 0 1-8.5-8.5 2.8 2.8 0 0 1 .8-2.8l1.1-.2Z"
                    fill="white"
                />
            </svg>
            <span className={iconOnly ? 'sr-only' : ''}>{phone}</span>
        </a>
    );
}
