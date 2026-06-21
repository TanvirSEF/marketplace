import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useInitials } from '../use-initials';

describe('useInitials', () => {
    it('returns initials from full name', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('John Doe')).toBe('JD');
    });

    it('returns initials from single name', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('John')).toBe('J');
    });

    it('returns initials from three names (first and last)', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('John Michael Doe')).toBe('JD');
    });

    it('handles empty string', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('')).toBe('');
    });

    it('handles undefined', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current(undefined)).toBe('');
    });

    it('handles name with extra spaces', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('  John   Doe  ')).toBe('JD');
    });

    it('converts initials to uppercase', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('john doe')).toBe('JD');
    });

    it('handles special characters in name', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('Jean-Pierre Martin')).toBe('JM');
    });

    it('handles unicode characters', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('José García')).toBe('JG');
    });

    it('limits to two initials maximum', () => {
        const { result } = renderHook(() => useInitials());
        expect(result.current('John Paul George Ringo')).toBe('JR');
    });
});
