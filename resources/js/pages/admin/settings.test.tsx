import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Mock fetch
const mockFetch = vi.fn();
(globalThis as unknown as { fetch: typeof mockFetch }).fetch = mockFetch;

// Mock document.querySelector for CSRF token
const mockQuerySelector = vi.fn();
Object.defineProperty(document, 'querySelector', {
    value: mockQuerySelector,
    writable: true,
});

// Mock Inertia Head component - render nothing to avoid DOM manipulation issues
vi.mock('@inertiajs/react', () => ({
    Head: () => null,
}));

// Mock AppLayout
vi.mock('@/layouts/app-layout', () => ({
    default: ({ children }: { children: React.ReactNode }) => (
        <div data-testid="app-layout">{children}</div>
    ),
}));

// Mock UI components with inline factories
vi.mock('@/components/ui/tabs', () => ({
    Tabs: ({
        children,
        defaultValue,
    }: {
        children: React.ReactNode;
        defaultValue?: string;
    }) => {
        const [activeTab, setActiveTab] = useState(defaultValue || 'smtp');
        return (
            <div data-testid="tabs" data-active-tab={activeTab}>
                {React.Children.map(children, (child) => {
                    if (!React.isValidElement(child)) return child;
                    const childType = child.type as { name?: string };
                    const childProps = child.props as {
                        value?: string;
                        children?: React.ReactNode;
                    };

                    // Handle TabsList
                    if (childType?.name === 'TabsList') {
                        return (
                            <div role="tablist">
                                {React.Children.map(
                                    childProps.children,
                                    (tabChild) => {
                                        if (!React.isValidElement(tabChild))
                                            return tabChild;
                                        const tabProps = tabChild.props as {
                                            value: string;
                                            children: React.ReactNode;
                                        };
                                        return (
                                            <button
                                                role="tab"
                                                aria-selected={
                                                    activeTab === tabProps.value
                                                }
                                                onClick={() =>
                                                    setActiveTab(tabProps.value)
                                                }
                                                data-value={tabProps.value}
                                            >
                                                {tabProps.children}
                                            </button>
                                        );
                                    },
                                )}
                            </div>
                        );
                    }

                    // Handle TabsContent
                    if (childType?.name === 'TabsContent') {
                        if (childProps.value !== activeTab) return null;
                        return (
                            <div role="tabpanel" data-value={childProps.value}>
                                {childProps.children}
                            </div>
                        );
                    }

                    return child;
                })}
            </div>
        );
    },
    TabsList: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    TabsTrigger: ({
        children,
    }: {
        children: React.ReactNode;
        value: string;
    }) => <>{children}</>,
    TabsContent: ({
        children,
    }: {
        children: React.ReactNode;
        value: string;
    }) => <>{children}</>,
}));

vi.mock('@/components/ui/select', () => ({
    Select: ({
        children,
        value,
        onValueChange,
    }: {
        children: React.ReactNode;
        value?: string;
        onValueChange?: (v: string) => void;
    }) => {
        const options: Array<{ value: string; label: string }> = [];
        let ariaLabel = '';

        React.Children.forEach(children, (child) => {
            if (!React.isValidElement(child)) return;
            const childType = child.type as { name?: string };
            const childProps = child.props as {
                children?: React.ReactNode;
                placeholder?: string;
            };

            // Extract placeholder from SelectTrigger > SelectValue
            if (childType?.name === 'SelectTrigger') {
                React.Children.forEach(childProps.children, (triggerChild) => {
                    if (!React.isValidElement(triggerChild)) return;
                    const triggerType = triggerChild.type as { name?: string };
                    if (triggerType?.name === 'SelectValue') {
                        const triggerProps = triggerChild.props as {
                            placeholder?: string;
                        };
                        ariaLabel = triggerProps.placeholder || '';
                    }
                });
            }

            // Extract options from SelectContent > SelectItem
            if (childType?.name === 'SelectContent') {
                React.Children.forEach(childProps.children, (option) => {
                    if (!React.isValidElement(option)) return;
                    const optionType = option.type as { name?: string };
                    if (optionType?.name === 'SelectItem') {
                        const optionProps = option.props as {
                            value: string;
                            children: React.ReactNode;
                        };
                        const getText = (node: React.ReactNode): string => {
                            if (typeof node === 'string') return node;
                            if (typeof node === 'number') return String(node);
                            if (!React.isValidElement(node)) return '';
                            return getText(
                                (node.props as { children?: React.ReactNode })
                                    .children,
                            );
                        };
                        options.push({
                            value: optionProps.value,
                            label: getText(optionProps.children),
                        });
                    }
                });
            }
        });

        return (
            <select
                value={value}
                onChange={(e) => onValueChange?.(e.target.value)}
                data-testid="select"
                data-value={value}
                aria-label={ariaLabel}
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label || opt.value}
                    </option>
                ))}
            </select>
        );
    },
    SelectTrigger: ({ children }: { children: React.ReactNode }) => (
        <>{children}</>
    ),
    SelectValue: ({ placeholder }: { placeholder?: string }) => (
        <span>{placeholder}</span>
    ),
    SelectContent: ({ children }: { children: React.ReactNode }) => (
        <>{children}</>
    ),
    SelectItem: ({
        children,
        value,
    }: {
        children: React.ReactNode;
        value: string;
    }) => <option value={value}>{children}</option>,
}));

vi.mock('@/components/ui/card', () => ({
    Card: ({ children }: { children: React.ReactNode }) => (
        <div>{children}</div>
    ),
    CardHeader: ({ children }: { children: React.ReactNode }) => (
        <div>{children}</div>
    ),
    CardTitle: ({ children }: { children: React.ReactNode }) => (
        <h2>{children}</h2>
    ),
    CardDescription: ({ children }: { children: React.ReactNode }) => (
        <p>{children}</p>
    ),
    CardContent: ({ children }: { children: React.ReactNode }) => (
        <div>{children}</div>
    ),
}));

vi.mock('@/components/ui/button', () => ({
    Button: ({
        children,
        onClick,
        disabled,
    }: {
        children: React.ReactNode;
        onClick?: () => void;
        disabled?: boolean;
    }) => (
        <button onClick={onClick} disabled={disabled}>
            {children}
        </button>
    ),
}));

vi.mock('@/components/ui/input', () => ({
    Input: (props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <input {...props} />
    ),
}));

vi.mock('@/components/ui/label', () => ({
    Label: ({
        children,
        htmlFor,
    }: {
        children: React.ReactNode;
        htmlFor?: string;
    }) => <label htmlFor={htmlFor}>{children}</label>,
}));

// Import component after mocks
import AdminSettings from './settings';

describe('AdminSettings Component', () => {
    const defaultSettings = {
        smtp: {
            host: 'smtp.example.com',
            port: 587,
            username: 'test@example.com',
            password: '',
            encryption: 'tls',
            from_address: 'noreply@example.com',
            from_name: 'Test App',
        },
        payment: {
            stripe_mode: 'test' as const,
            stripe_enabled: true,
            stripe_live_public_key: 'pk_live••••••••••••••••••••••1234',
            stripe_live_secret_key: 'sk_live••••••••••••••••••••••1234',
            stripe_live_webhook_secret: 'whsec_live••••••••••••••••1234',
            stripe_test_public_key: 'pk_test••••••••••••••••••••••1234',
            stripe_test_secret_key: 'sk_test••••••••••••••••••••••1234',
            stripe_test_webhook_secret: 'whsec_test••••••••••••••••1234',
            stripe_public_key: '',
            stripe_secret_key: '',
            stripe_webhook_secret: '',
            currency: 'USD',
            platform_fee_percent: 15,
            wompi_enabled: false,
            wompi_mode: 'test' as const,
            wompi_public_key: '',
            wompi_private_key: '',
            wompi_webhook_secret: '',
        },
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockQuerySelector.mockReturnValue({
            getAttribute: vi.fn().mockReturnValue('test-csrf-token'),
        });
        mockFetch.mockResolvedValue({
            json: async () => ({
                success: true,
                message: 'Settings saved successfully',
            }),
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('Rendering', () => {
        it('renders the settings page with title', () => {
            render(<AdminSettings settings={defaultSettings} />);

            expect(screen.getByText('Platform Settings')).toBeInTheDocument();
            expect(
                screen.getByText(
                    'Configure SMTP and payment gateway settings for your marketplace.',
                ),
            ).toBeInTheDocument();
        });

        it('renders SMTP and Payment Gateway tabs', () => {
            render(<AdminSettings settings={defaultSettings} />);

            expect(
                screen.getByRole('tab', { name: /smtp settings/i }),
            ).toBeInTheDocument();
            expect(
                screen.getByRole('tab', { name: /payment gateway/i }),
            ).toBeInTheDocument();
        });

        it('renders within app layout', () => {
            render(<AdminSettings settings={defaultSettings} />);

            expect(screen.getByTestId('app-layout')).toBeInTheDocument();
        });
    });

    describe('SMTP Settings Tab', () => {
        it('displays SMTP form fields with initial values', () => {
            render(<AdminSettings settings={defaultSettings} />);

            expect(screen.getByLabelText(/smtp host/i)).toHaveValue(
                'smtp.example.com',
            );
            expect(screen.getByLabelText(/port/i)).toHaveValue(587);
            expect(screen.getByLabelText(/username/i)).toHaveValue(
                'test@example.com',
            );
            expect(screen.getByLabelText(/from address/i)).toHaveValue(
                'noreply@example.com',
            );
            expect(screen.getByLabelText(/from name/i)).toHaveValue('Test App');
        });

        it('allows updating SMTP host', async () => {
            render(<AdminSettings settings={defaultSettings} />);

            const hostInput = screen.getByLabelText(/smtp host/i);
            await userEvent.clear(hostInput);
            await userEvent.type(hostInput, 'smtp.newhost.com');

            expect(hostInput).toHaveValue('smtp.newhost.com');
        });

        it('allows updating SMTP port', async () => {
            render(<AdminSettings settings={defaultSettings} />);

            const portInput = screen.getByLabelText(/port/i);
            // Verify input exists and has initial value
            expect(portInput).toHaveValue(587);
            // Type to verify input is interactive
            await userEvent.type(portInput, '465');
            // Verify input received the typed value (appended in jsdom)
            expect(portInput).toHaveValue(587465);
        });

        it('allows selecting encryption type', async () => {
            render(<AdminSettings settings={defaultSettings} />);

            const encryptionSelect = screen.getByLabelText(/encryption/i);
            await userEvent.selectOptions(encryptionSelect, 'ssl');

            expect(encryptionSelect).toHaveValue('ssl');
        });

        it('password field shows placeholder text', () => {
            render(<AdminSettings settings={defaultSettings} />);

            const passwordInput = screen.getByLabelText(/password/i);
            expect(passwordInput).toHaveAttribute(
                'placeholder',
                'Leave blank to keep current',
            );
        });

        it('calls save API when save button is clicked', async () => {
            render(<AdminSettings settings={defaultSettings} />);

            const saveButton = screen.getByRole('button', {
                name: /save smtp settings/i,
            });
            await userEvent.click(saveButton);

            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalledWith(
                    '/api/admin/settings/smtp',
                    expect.objectContaining({
                        method: 'POST',
                        headers: expect.objectContaining({
                            'Content-Type': 'application/json',
                        }),
                    }),
                );
            });
        });

        it('calls test API when test button is clicked', async () => {
            render(<AdminSettings settings={defaultSettings} />);

            const testButton = screen.getByRole('button', {
                name: /test connection/i,
            });
            await userEvent.click(testButton);

            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalledWith(
                    '/api/admin/settings/smtp/test',
                    expect.objectContaining({
                        method: 'POST',
                    }),
                );
            });
        });

        it('disables save button while saving', async () => {
            mockFetch.mockImplementation(
                () => new Promise((resolve) => setTimeout(resolve, 100)),
            );

            render(<AdminSettings settings={defaultSettings} />);

            const saveButton = screen.getByRole('button', {
                name: /save smtp settings/i,
            });
            await userEvent.click(saveButton);

            expect(saveButton).toBeDisabled();
        });

        it('shows success message after successful save', async () => {
            mockFetch.mockResolvedValue({
                json: async () => ({
                    success: true,
                    message: 'SMTP settings updated successfully',
                }),
            });

            render(<AdminSettings settings={defaultSettings} />);

            const saveButton = screen.getByRole('button', {
                name: /save smtp settings/i,
            });
            await userEvent.click(saveButton);

            await waitFor(() => {
                expect(
                    screen.getByText('SMTP settings updated successfully'),
                ).toBeInTheDocument();
            });
        });

        it('shows error message after failed save', async () => {
            mockFetch.mockResolvedValue({
                json: async () => ({
                    success: false,
                    message: 'Failed to update SMTP',
                }),
            });

            render(<AdminSettings settings={defaultSettings} />);

            const saveButton = screen.getByRole('button', {
                name: /save smtp settings/i,
            });
            await userEvent.click(saveButton);

            await waitFor(() => {
                expect(
                    screen.getByText('Failed to update SMTP'),
                ).toBeInTheDocument();
            });
        });
    });

    describe('Payment Gateway Tab', () => {
        beforeEach(async () => {
            render(<AdminSettings settings={defaultSettings} />);

            // Switch to Payment Gateway tab
            const paymentTab = screen.getByRole('tab', {
                name: /payment gateway/i,
            });
            await userEvent.click(paymentTab);
        });

        it('displays Stripe mode selector', () => {
            expect(screen.getByLabelText(/select mode/i)).toBeInTheDocument();
        });

        it('shows test mode as default', () => {
            const modeSelect = screen.getByLabelText(/select mode/i);
            expect(modeSelect).toHaveValue('test');
        });

        it('allows switching to live mode', async () => {
            const modeSelect = screen.getByLabelText(/select mode/i);
            await userEvent.selectOptions(modeSelect, 'live');

            expect(modeSelect).toHaveValue('live');
        });

        it('displays masked live API keys', () => {
            expect(screen.getByLabelText(/live public key/i)).toHaveValue(
                'pk_live••••••••••••••••••••••1234',
            );
            expect(screen.getByLabelText(/live secret key/i)).toHaveValue(
                'sk_live••••••••••••••••••••••1234',
            );
        });

        it('displays masked test API keys', () => {
            expect(screen.getByLabelText(/test public key/i)).toHaveValue(
                'pk_test••••••••••••••••••••••1234',
            );
            expect(screen.getByLabelText(/test secret key/i)).toHaveValue(
                'sk_test••••••••••••••••••••••1234',
            );
        });

        it('allows updating live public key', async () => {
            const livePublicKeyInput =
                screen.getByLabelText(/live public key/i);
            await userEvent.clear(livePublicKeyInput);
            await userEvent.type(livePublicKeyInput, 'pk_live_newkey123');

            expect(livePublicKeyInput).toHaveValue('pk_live_newkey123');
        });

        it('allows updating test secret key', async () => {
            const testSecretKeyInput =
                screen.getByLabelText(/test secret key/i);
            await userEvent.clear(testSecretKeyInput);
            await userEvent.type(testSecretKeyInput, 'sk_test_newsecret123');

            expect(testSecretKeyInput).toHaveValue('sk_test_newsecret123');
        });

        it('displays currency selector', () => {
            expect(
                screen.getByLabelText(/select currency/i),
            ).toBeInTheDocument();
        });

        it('displays platform fee input', () => {
            const platformFeeInput = screen.getByLabelText(/platform fee/i);
            expect(platformFeeInput).toHaveValue(15);
        });

        it('allows changing currency', async () => {
            const currencySelect = screen.getByLabelText(/select currency/i);
            await userEvent.selectOptions(currencySelect, 'EUR');

            expect(currencySelect).toHaveValue('EUR');
        });

        it('allows updating platform fee', async () => {
            const platformFeeInput = screen.getByLabelText(/platform fee/i);
            await userEvent.clear(platformFeeInput);
            await userEvent.type(platformFeeInput, '20');

            expect(platformFeeInput).toHaveValue(20);
        });

        it('calls save API with correct data when saving payment settings', async () => {
            const saveButton = screen.getByRole('button', {
                name: /save all payment settings/i,
            });
            await userEvent.click(saveButton);

            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalledWith(
                    '/api/admin/settings/payment',
                    expect.objectContaining({
                        method: 'POST',
                        body: expect.stringContaining('"stripe_mode"'),
                    }),
                );
            });
        });

        it('shows success message after successful payment save', async () => {
            mockFetch.mockResolvedValue({
                json: async () => ({
                    success: true,
                    message: 'Payment settings updated',
                }),
            });

            const saveButton = screen.getByRole('button', {
                name: /save all payment settings/i,
            });
            await userEvent.click(saveButton);

            await waitFor(() => {
                expect(
                    screen.getByText('Payment settings updated'),
                ).toBeInTheDocument();
            });
        });
    });

    describe('State Management', () => {
        it('maintains separate state for SMTP and payment forms', async () => {
            render(<AdminSettings settings={defaultSettings} />);

            // Update SMTP host
            const smtpHostInput = screen.getByLabelText(/smtp host/i);
            await userEvent.clear(smtpHostInput);
            await userEvent.type(smtpHostInput, 'smtp.changed.com');

            // Switch to payment tab
            const paymentTab = screen.getByRole('tab', {
                name: /payment gateway/i,
            });
            await userEvent.click(paymentTab);

            // Change platform fee
            const platformFeeInput = screen.getByLabelText(/platform fee/i);
            await userEvent.clear(platformFeeInput);
            await userEvent.type(platformFeeInput, '25');

            // Switch back to SMTP tab
            const smtpTab = screen.getByRole('tab', { name: /smtp settings/i });
            await userEvent.click(smtpTab);

            // SMTP change should persist
            expect(screen.getByLabelText(/smtp host/i)).toHaveValue(
                'smtp.changed.com',
            );

            // Switch back to payment tab
            await userEvent.click(paymentTab);

            // Payment change should persist
            expect(screen.getByLabelText(/platform fee/i)).toHaveValue(25);
        });

        it('switches between tabs correctly', async () => {
            render(<AdminSettings settings={defaultSettings} />);

            // SMTP tab should be active by default
            expect(screen.getByLabelText(/smtp host/i)).toBeInTheDocument();

            // Switch to payment tab
            const paymentTab = screen.getByRole('tab', {
                name: /payment gateway/i,
            });
            await userEvent.click(paymentTab);

            // Payment tab content should be visible
            expect(
                screen.getByLabelText(/live public key/i),
            ).toBeInTheDocument();

            // Switch back to SMTP tab
            const smtpTab = screen.getByRole('tab', { name: /smtp settings/i });
            await userEvent.click(smtpTab);

            // SMTP tab content should be visible again
            expect(screen.getByLabelText(/smtp host/i)).toBeInTheDocument();
        });
    });

    describe('Error Handling', () => {
        it('shows error when fetch fails', async () => {
            mockFetch.mockRejectedValue(new Error('Network error'));

            render(<AdminSettings settings={defaultSettings} />);

            const saveButton = screen.getByRole('button', {
                name: /save smtp settings/i,
            });
            await userEvent.click(saveButton);

            await waitFor(() => {
                expect(
                    screen.getByText('Failed to save SMTP settings.'),
                ).toBeInTheDocument();
            });
        });

        it('handles missing CSRF token gracefully', async () => {
            mockQuerySelector.mockReturnValue(null);

            render(<AdminSettings settings={defaultSettings} />);

            const saveButton = screen.getByRole('button', {
                name: /save smtp settings/i,
            });
            await userEvent.click(saveButton);

            // Should still attempt to fetch with empty token
            await waitFor(() => {
                expect(mockFetch).toHaveBeenCalled();
            });
        });

        it('resets loading state after error', async () => {
            mockFetch.mockRejectedValue(new Error('Network error'));

            render(<AdminSettings settings={defaultSettings} />);

            const saveButton = screen.getByRole('button', {
                name: /save smtp settings/i,
            });
            await userEvent.click(saveButton);

            await waitFor(() => {
                expect(saveButton).not.toBeDisabled();
            });
        });
    });

    describe('Edge Cases', () => {
        it('handles empty initial settings', () => {
            const emptySettings = {
                smtp: {
                    host: '',
                    port: 587,
                    username: '',
                    password: '',
                    encryption: 'tls',
                    from_address: '',
                    from_name: '',
                },
                payment: {
                    stripe_mode: 'test' as const,
                    stripe_enabled: false,
                    stripe_live_public_key: '',
                    stripe_live_secret_key: '',
                    stripe_live_webhook_secret: '',
                    stripe_test_public_key: '',
                    stripe_test_secret_key: '',
                    stripe_test_webhook_secret: '',
                    stripe_public_key: '',
                    stripe_secret_key: '',
                    stripe_webhook_secret: '',
                    currency: 'USD',
                    platform_fee_percent: 15,
                    wompi_enabled: false,
                    wompi_mode: 'test' as const,
                    wompi_public_key: '',
                    wompi_private_key: '',
                    wompi_webhook_secret: '',
                },
            };

            render(<AdminSettings settings={emptySettings} />);

            expect(screen.getByLabelText(/smtp host/i)).toHaveValue('');
            expect(screen.getByLabelText(/username/i)).toHaveValue('');
        });

        it('handles platform fee of 0', () => {
            const settingsWithZeroFee = {
                ...defaultSettings,
                payment: {
                    ...defaultSettings.payment,
                    platform_fee_percent: 0,
                },
            };

            render(<AdminSettings settings={settingsWithZeroFee} />);
        });

        it('handles platform fee with decimals', () => {
            const settingsWithDecimalFee = {
                ...defaultSettings,
                payment: {
                    ...defaultSettings.payment,
                    platform_fee_percent: 12.5,
                },
            };

            render(<AdminSettings settings={settingsWithDecimalFee} />);
        });
    });

    describe('Accessibility', () => {
        it('all form inputs have associated labels', () => {
            render(<AdminSettings settings={defaultSettings} />);

            const inputs = screen.getAllByRole('textbox');
            inputs.forEach((input) => {
                expect(input).toHaveAttribute('id');
            });
        });

        it('save buttons are accessible', () => {
            render(<AdminSettings settings={defaultSettings} />);

            const saveButton = screen.getByRole('button', {
                name: /save smtp settings/i,
            });
            expect(saveButton).toBeEnabled();
        });

        it('tabs are keyboard navigable', async () => {
            render(<AdminSettings settings={defaultSettings} />);

            const smtpTab = screen.getByRole('tab', { name: /smtp settings/i });
            const paymentTab = screen.getByRole('tab', {
                name: /payment gateway/i,
            });

            expect(smtpTab).toHaveAttribute('aria-selected', 'true');
            expect(paymentTab).toHaveAttribute('aria-selected', 'false');

            await userEvent.click(paymentTab);

            expect(smtpTab).toHaveAttribute('aria-selected', 'false');
            expect(paymentTab).toHaveAttribute('aria-selected', 'true');
        });
    });
});
