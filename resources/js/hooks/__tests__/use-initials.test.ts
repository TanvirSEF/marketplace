import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useInitials } from '../use-initials';

describe('useInitials', () => {
    it('returns a function to generate initials', () => {
        const { result } = renderHook(() => useInitials());
        expect(typeof result.current).toBe('function');
    });

    it('generates initials from full name', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('John Doe')).toBe('JD');
    });

    it('generates initials from single name', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('John')).toBe('J');
    });

    it('generates initials from three names (first and last)', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('John Michael Doe')).toBe('JD');
    });

    it('handles empty string', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('')).toBe('');
    });

    it('handles name with extra spaces', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('  John   Doe  ')).toBe('JD');
    });

    it('converts initials to uppercase', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('john doe')).toBe('JD');
    });

    it('handles special characters in name', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('Jean-Pierre Martin')).toBe('JM');
    });

    it('handles unicode characters', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('José García')).toBe('JG');
    });

    it('limits to two initials maximum', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('John Paul George Ringo')).toBe('JR');
    });

    it('handles names with only spaces', () => {
        const { result } = renderHook(() => useInitials());
        const getInitials = result.current;

        expect(getInitials('   ')).toBe('');
    });
});
