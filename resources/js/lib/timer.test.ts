import { describe, expect, it } from 'vitest';
import { clockOffset, elapsedSeconds, remainingSeconds, type TimerState } from './timer';

const base: TimerState = {
    status: 'running', planned_seconds: 1500, accumulated_seconds: 0, last_resumed_ms: 1_000_000, server_now_ms: 1_000_000,
};

describe('timer', () => {
    it('menghitung dari timestamp, bukan jumlah tick (tab tidak aktif 10 menit)', () => {
        expect(elapsedSeconds(base, 1_000_000 + 600_000)).toBe(600);
        expect(remainingSeconds(base, 1_000_000 + 600_000)).toBe(900);
    });
    it('menjumlahkan waktu terkumpul saat dilanjutkan setelah pause', () => {
        expect(elapsedSeconds({ ...base, accumulated_seconds: 120 }, 1_000_000 + 30_000)).toBe(150);
    });
    it('tidak bertambah saat paused', () => {
        const paused: TimerState = { ...base, status: 'paused', accumulated_seconds: 300, last_resumed_ms: null };
        expect(elapsedSeconds(paused, 9_999_999)).toBe(300);
    });
    it('sisa waktu tidak pernah negatif', () => {
        expect(remainingSeconds(base, 1_000_000 + 99_999_999)).toBe(0);
    });
    it('memakai offset jam server agar tidak terpengaruh jam klien yang salah', () => {
        const offset = clockOffset(1_000_000, 400_000); // jam klien lambat 600 dtk
        expect(elapsedSeconds(base, 400_000 + 60_000, offset)).toBe(60);
    });
});
