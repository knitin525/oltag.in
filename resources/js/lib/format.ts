export function formatInr(paise: number): string {
    const rupees = paise / 100;
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(rupees);
}

export function formatIstDate(isoString: string | null | undefined, includeTime = false): string {
    if (!isoString) return '—';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        ...(includeTime
            ? {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
              }
            : {}),
    }).format(date);
}
