export function fmtMinutes(m: number): string {
    if (m < 60) return `${m} mnt`;
    const h = Math.floor(m / 60);
    const r = m % 60;
    return r ? `${h}j ${r}m` : `${h}j`;
}

/** Parse 'YYYY-MM-DD' (atau ISO) sebagai tanggal lokal, tanpa pergeseran zona waktu. */
export function parseDate(s: string): Date {
    return new Date(s.slice(0, 10) + 'T00:00:00');
}

export function toISO(d: Date): string {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(s: string, n: number): string {
    const d = parseDate(s);
    d.setDate(d.getDate() + n);
    return toISO(d);
}

export function fmtDate(s: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }): string {
    return parseDate(s).toLocaleDateString('id-ID', opts);
}

export function fmtClock(totalSeconds: number): string {
    const s = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const DAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function greeting(timeZone: string, now = new Date()): string {
    const h = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone }).format(now)) % 24;
    if (h < 11) return 'Selamat pagi';
    if (h < 15) return 'Selamat siang';
    if (h < 19) return 'Selamat sore';
    return 'Selamat malam';
}
