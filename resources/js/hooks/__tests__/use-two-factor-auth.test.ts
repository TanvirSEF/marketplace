import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OTP_MAX_LENGTH, useTwoFactorAuth } from '../use-two-factor-auth';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock routes
vi.mock('@/routes/two-factor', () => ({
    qrCode: { url: () => '/two-factor/qr-code' },
    secretKey: { url: () => '/two-factor/secret-key' },
    recoveryCodes: { url: () => '/two-factor/recovery-codes' },
}));

describe('useTwoFactorAuth', () => {
    beforeEach(() => {
        mockFetch.mockClear();
    });

    describe('Constants', () => {
        it('exports OTP_MAX_LENGTH constant', () => {
            expect(OTP_MAX_LENGTH).toBe(6);
        });
    });

    describe('Initial State', () => {
        it('initializes with null QR code', () => {
            const { result } = renderHook(() => useTwoFactorAuth());
            expect(result.current.qrCodeSvg).toBeNull();
        });

        it('initializes with null manual setup key', () => {
            const { result } = renderHook(() => useTwoFactorAuth());
            expect(result.current.manualSetupKey).toBeNull();
        });

        it('initializes with empty recovery codes list', () => {
            const { result } = renderHook(() => useTwoFactorAuth());
            expect(result.current.recoveryCodesList).toEqual([]);
        });

        it('initializes with empty errors array', () => {
            const { result } = renderHook(() => useTwoFactorAuth());
            expect(result.current.errors).toEqual([]);
        });

        it('initializes hasSetupData as false', () => {
            const { result } = renderHook(() => useTwoFactorAuth());
            expect(result.current.hasSetupData).toBe(false);
        });
    });

    describe('fetchQrCode', () => {
        it('successfully fetches QR code SVG', async () => {
            const mockSvg = '<svg>QR Code</svg>';
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ svg: mockSvg }),
            });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchQrCode();
            });

            expect(result.current.qrCodeSvg).toBe(mockSvg);
            expect(mockFetch).toHaveBeenCalledWith('/two-factor/qr-code', {
                headers: { Accept: 'application/json' },
            });
        });

        it('handles QR code fetch failure', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
            });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchQrCode();
            });

            expect(result.current.qrCodeSvg).toBeNull();
            expect(result.current.errors).toContain('Failed to fetch QR code');
        });
    });

    describe('fetchSetupKey', () => {
        it('successfully fetches setup key', async () => {
            const mockKey = 'ABCDEFGH12345678';
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ secretKey: mockKey }),
            });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchSetupKey();
            });

            expect(result.current.manualSetupKey).toBe(mockKey);
            expect(mockFetch).toHaveBeenCalledWith('/two-factor/secret-key', {
                headers: { Accept: 'application/json' },
            });
        });

        it('handles setup key fetch failure', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
            });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchSetupKey();
            });

            expect(result.current.manualSetupKey).toBeNull();
            expect(result.current.errors).toContain(
                'Failed to fetch a setup key',
            );
        });
    });

    describe('fetchRecoveryCodes', () => {
        it('successfully fetches recovery codes', async () => {
            const mockCodes = ['code1', 'code2', 'code3'];
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => mockCodes,
            });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchRecoveryCodes();
            });

            expect(result.current.recoveryCodesList).toEqual(mockCodes);
            expect(mockFetch).toHaveBeenCalledWith(
                '/two-factor/recovery-codes',
                {
                    headers: { Accept: 'application/json' },
                },
            );
        });

        it('handles recovery codes fetch failure', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
            });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchRecoveryCodes();
            });

            expect(result.current.recoveryCodesList).toEqual([]);
            expect(result.current.errors).toContain(
                'Failed to fetch recovery codes',
            );
        });

        it('clears previous errors before fetching', async () => {
            const { result } = renderHook(() => useTwoFactorAuth());

            // Add an error first
            await act(async () => {
                await result.current.fetchQrCode();
            });

            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ['code1'],
            });

            await act(async () => {
                await result.current.fetchRecoveryCodes();
            });

            expect(result.current.errors).toEqual([]);
        });
    });

    describe('fetchSetupData', () => {
        it('fetches both QR code and setup key', async () => {
            const mockSvg = '<svg>QR</svg>';
            const mockKey = 'KEY123';

            mockFetch
                .mockResolvedValueOnce({
                    ok: true,
                    json: async () => ({ svg: mockSvg }),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: async () => ({ secretKey: mockKey }),
                });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchSetupData();
            });

            await waitFor(() => {
                expect(result.current.qrCodeSvg).toBe(mockSvg);
                expect(result.current.manualSetupKey).toBe(mockKey);
            });
        });

        it('clears errors before fetching setup data', async () => {
            const { result } = renderHook(() => useTwoFactorAuth());

            mockFetch
                .mockResolvedValueOnce({
                    ok: true,
                    json: async () => ({ svg: '<svg></svg>' }),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: async () => ({ secretKey: 'KEY' }),
                });

            await act(async () => {
                await result.current.fetchSetupData();
            });

            expect(result.current.errors).toEqual([]);
        });
    });

    describe('hasSetupData', () => {
        it('returns true when both QR code and setup key are present', async () => {
            mockFetch
                .mockResolvedValueOnce({
                    ok: true,
                    json: async () => ({ svg: '<svg></svg>' }),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: async () => ({ secretKey: 'KEY' }),
                });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchSetupData();
            });

            await waitFor(() => {
                expect(result.current.hasSetupData).toBe(true);
            });
        });

        it('returns false when only QR code is present', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                json: async () => ({ svg: '<svg></svg>' }),
            });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchQrCode();
            });

            expect(result.current.hasSetupData).toBe(false);
        });
    });

    describe('clearErrors', () => {
        it('clears all errors', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
            });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchQrCode();
            });

            expect(result.current.errors.length).toBeGreaterThan(0);

            act(() => {
                result.current.clearErrors();
            });

            expect(result.current.errors).toEqual([]);
        });
    });

    describe('clearSetupData', () => {
        it('clears QR code, setup key, and errors', async () => {
            mockFetch
                .mockResolvedValueOnce({
                    ok: true,
                    json: async () => ({ svg: '<svg></svg>' }),
                })
                .mockResolvedValueOnce({
                    ok: true,
                    json: async () => ({ secretKey: 'KEY' }),
                });

            const { result } = renderHook(() => useTwoFactorAuth());

            await act(async () => {
                await result.current.fetchSetupData();
            });

            act(() => {
                result.current.clearSetupData();
            });

            expect(result.current.qrCodeSvg).toBeNull();
            expect(result.current.manualSetupKey).toBeNull();
            expect(result.current.errors).toEqual([]);
        });
    });
});
