export interface TimerState {
    status: 'running' | 'paused' | 'completed' | 'cancelled';
    planned_seconds: number;
    accumulated_seconds: number;
    last_resumed_ms: number | null;
    server_now_ms: number;
}

/** Selisih jam server - jam klien, dihitung sekali saat state diterima. */
export function clockOffset(serverNowMs: number, clientNowMs: number): number {
    return serverNowMs - clientNowMs;
}

/** Durasi berjalan dari timestamp aktual (bukan penghitung per detik), sehingga akurat saat tab tidak aktif. */
export function elapsedSeconds(s: TimerState, clientNowMs: number, offsetMs = 0): number {
    let ms = s.accumulated_seconds * 1000;
    if (s.status === 'running' && s.last_resumed_ms !== null) {
        ms += Math.max(0, clientNowMs + offsetMs - s.last_resumed_ms);
    }
    return Math.floor(ms / 1000);
}

export function remainingSeconds(s: TimerState, clientNowMs: number, offsetMs = 0): number {
    return Math.max(0, s.planned_seconds - elapsedSeconds(s, clientNowMs, offsetMs));
}
