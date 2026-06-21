import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GtmSettings from '../admin/gtm-settings';

const mockFetch = vi.fn();
(globalThis as unknown as { fetch: typeof mockFetch }).fetch = mockFetch;

const mockQuerySelector = vi.fn();
Object.defineProperty(document, 'querySelector', {
    value: mockQuerySelector,
    writable: true,
});

describe('GtmSettings', () => {
    beforeEach(() => {
        mockFetch.mockClear();
        mockQuerySelector.mockReturnValue({ getAttribute: () => 'test-csrf' });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('Rendering', () => {
        it('renders GTM container ID input', () => {
            render(<GtmSettings />);
            const input = screen.getByPlaceholderText('GTM-XXXXXXX');
            expect(input).toBeInTheDocument();
        });

        it('populates input with initial GTM ID', () => {
            render(<GtmSettings initialGtmId="GTM-TEST12" />);
            const input = screen.getByDisplayValue('GTM-TEST12');
            expect(input).toBeInTheDocument();
        });

        it('renders empty input when no initial ID', () => {
            render(<GtmSettings />);
            const input = screen.getByPlaceholderText('GTM-XXXXXXX');
            expect(input).toHaveValue('');
        });

        it('renders save button', () => {
            render(<GtmSettings />);
            expect(screen.getByText('Save GTM Settings')).toBeInTheDocument();
        });

        it('shows info banner when GTM ID is set', () => {
            render(<GtmSettings initialGtmId="GTM-ABC123" />);
            expect(
                screen.getByText(/GTM script will be injected/),
            ).toBeInTheDocument();
            expect(screen.getByText('GTM-ABC123')).toBeInTheDocument();
        });

        it('hides info banner when GTM ID is empty', () => {
            render(<GtmSettings />);
            expect(
                screen.queryByText(/GTM script will be injected/),
            ).not.toBeInTheDocument();
        });

        it('handles null initialGtmId gracefully', () => {
            render(<GtmSettings initialGtmId={null as unknown as undefined} />);
            const input = screen.getByPlaceholderText('GTM-XXXXXXX');
            expect(input).toHaveValue('');
        });
    });

    describe('Saving', () => {
        it('calls API with correct payload on save', async () => {
            mockFetch.mockResolvedValueOnce({
                json: () =>
                    Promise.resolve({ success: true, message: 'Saved!' }),
            });

            render(<GtmSettings initialGtmId="GTM-TEST99" />);
            const saveBtn = screen.getByText('Save GTM Settings');

            await userEvent.click(saveBtn);

            expect(mockFetch).toHaveBeenCalledWith('/api/admin/settings/gtm', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': 'test-csrf',
                },
                body: JSON.stringify({ gtm_container_id: 'GTM-TEST99' }),
            });
        });

        it('sends null when GTM ID is empty', async () => {
            mockFetch.mockResolvedValueOnce({
                json: () =>
                    Promise.resolve({ success: true, message: 'Saved!' }),
            });

            render(<GtmSettings />);
            const saveBtn = screen.getByText('Save GTM Settings');

            await userEvent.click(saveBtn);

            expect(mockFetch).toHaveBeenCalledWith(
                '/api/admin/settings/gtm',
                expect.objectContaining({
                    body: JSON.stringify({ gtm_container_id: null }),
                }),
            );
        });

        it('shows success message on successful save', async () => {
            mockFetch.mockResolvedValueOnce({
                json: () =>
                    Promise.resolve({
                        success: true,
                        message: 'GTM container ID updated successfully.',
                    }),
            });

            render(<GtmSettings />);
            await userEvent.click(screen.getByText('Save GTM Settings'));

            await waitFor(() => {
                expect(
                    screen.getByText('GTM container ID updated successfully.'),
                ).toBeInTheDocument();
            });
        });

        it('shows error message on failed save', async () => {
            mockFetch.mockResolvedValueOnce({
                json: () =>
                    Promise.resolve({
                        success: false,
                        message: 'Validation error.',
                    }),
            });

            render(<GtmSettings />);
            await userEvent.click(screen.getByText('Save GTM Settings'));

            await waitFor(() => {
                expect(
                    screen.getByText('Validation error.'),
                ).toBeInTheDocument();
            });
        });

        it('shows error message on network failure', async () => {
            mockFetch.mockRejectedValueOnce(new Error('Network error'));

            render(<GtmSettings />);
            await userEvent.click(screen.getByText('Save GTM Settings'));

            await waitFor(() => {
                expect(
                    screen.getByText('Failed to save GTM settings.'),
                ).toBeInTheDocument();
            });
        });

        it('disables save button while saving', async () => {
            mockFetch.mockReturnValue(new Promise(() => {}));

            render(<GtmSettings />);
            const saveBtn = screen.getByText('Save GTM Settings');

            await userEvent.click(saveBtn);

            expect(screen.getByText('Saving...')).toBeInTheDocument();
        });
    });

    describe('Input interaction', () => {
        it('updates input value on typing', () => {
            render(<GtmSettings />);
            const input = screen.getByPlaceholderText('GTM-XXXXXXX');

            fireEvent.change(input, { target: { value: 'GTM-NEWID1' } });

            expect(input).toHaveValue('GTM-NEWID1');
        });

        it('shows info banner after typing valid GTM ID', () => {
            render(<GtmSettings />);
            const input = screen.getByPlaceholderText('GTM-XXXXXXX');

            fireEvent.change(input, { target: { value: 'GTM-SHOWME' } });

            expect(
                screen.getByText(/GTM script will be injected/),
            ).toBeInTheDocument();
            expect(screen.getByText('GTM-SHOWME')).toBeInTheDocument();
        });
    });
});
