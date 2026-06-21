import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KeyFeatures } from '../key-features';

describe('KeyFeatures', () => {
    const mockFeatures = [
        {
            icon: 'check',
            title: 'Feature 1',
            description: 'Description 1',
        },
        {
            icon: 'shield',
            title: 'Feature 2',
            description: 'Description 2',
        },
        {
            icon: 'refresh',
            title: 'Feature 3',
            description: '',
        },
    ];

    describe('Rendering', () => {
        it('renders all features', () => {
            render(<KeyFeatures features={mockFeatures} />);
            expect(screen.getByText('Feature 1')).toBeInTheDocument();
            expect(screen.getByText('Feature 2')).toBeInTheDocument();
            expect(screen.getByText('Feature 3')).toBeInTheDocument();
        });

        it('renders feature descriptions', () => {
            render(<KeyFeatures features={mockFeatures} />);
            expect(screen.getByText('Description 1')).toBeInTheDocument();
            expect(screen.getByText('Description 2')).toBeInTheDocument();
        });

        it('does not render empty descriptions', () => {
            render(<KeyFeatures features={mockFeatures} />);
            const feature3 = screen.getByText('Feature 3').parentElement;
            expect(feature3?.querySelector('p')).not.toBeInTheDocument();
        });

        it('renders default check icon when no icon specified', () => {
            const featuresWithoutIcons = [
                { title: 'Feature', description: 'Desc' },
            ];
            const { container } = render(
                <KeyFeatures features={featuresWithoutIcons} />,
            );
            expect(container.querySelector('svg')).toBeInTheDocument();
        });
    });

    describe('Variants', () => {
        it('renders list variant by default', () => {
            const { container } = render(
                <KeyFeatures features={mockFeatures} />,
            );
            expect(container.querySelector('ul')).toBeInTheDocument();
        });

        it('renders list variant when explicitly set', () => {
            const { container } = render(
                <KeyFeatures features={mockFeatures} variant="list" />,
            );
            expect(container.querySelector('ul')).toBeInTheDocument();
        });

        it('renders card variant when specified', () => {
            const { container } = render(
                <KeyFeatures features={mockFeatures} variant="card" />,
            );
            expect(container.querySelector('ul')).not.toBeInTheDocument();
            // Card variant uses grid layout
            const gridContainer = container.querySelector('.grid');
            expect(gridContainer).toBeInTheDocument();
        });
    });

    describe('Icon Mapping', () => {
        it('renders check icon correctly', () => {
            const features = [
                { icon: 'check', title: 'Test', description: '' },
            ];
            render(<KeyFeatures features={features} />);
            expect(screen.getByText('Test')).toBeInTheDocument();
        });

        it('renders shield icon correctly', () => {
            const features = [
                { icon: 'shield', title: 'Security', description: '' },
            ];
            render(<KeyFeatures features={features} />);
            expect(screen.getByText('Security')).toBeInTheDocument();
        });

        it('renders refresh icon correctly', () => {
            const features = [
                { icon: 'refresh', title: 'Updates', description: '' },
            ];
            render(<KeyFeatures features={features} />);
            expect(screen.getByText('Updates')).toBeInTheDocument();
        });

        it('falls back to check icon for unknown icon names', () => {
            const features = [
                { icon: 'unknown', title: 'Test', description: '' },
            ];
            const { container } = render(<KeyFeatures features={features} />);
            expect(container.querySelector('svg')).toBeInTheDocument();
        });
    });

    describe('Custom Styling', () => {
        it('applies custom className', () => {
            const { container } = render(
                <KeyFeatures
                    features={mockFeatures}
                    className="custom-class"
                />,
            );
            expect(
                container.querySelector('.custom-class'),
            ).toBeInTheDocument();
        });
    });

    describe('Edge Cases', () => {
        it('renders empty list when no features provided', () => {
            const { container } = render(<KeyFeatures features={[]} />);
            const list = container.querySelector('ul');
            expect(list?.children.length).toBe(0);
        });

        it('handles features with only title', () => {
            const features = [{ title: 'Title Only', description: '' }];
            render(<KeyFeatures features={features} />);
            expect(screen.getByText('Title Only')).toBeInTheDocument();
        });
    });
});
