import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductGallery } from '../product-gallery';

// Mock window.open
const mockWindowOpen = vi.fn();
Object.defineProperty(window, 'open', {
    value: mockWindowOpen,
    writable: true,
});

describe('ProductGallery', () => {
    const mockProps = {
        mainImage: 'https://example.com/main.jpg',
        galleryImages: [
            'https://example.com/gallery1.jpg',
            'https://example.com/gallery2.jpg',
        ],
        productTitle: 'Test Product',
    };

    beforeEach(() => {
        mockWindowOpen.mockClear();
    });

    describe('Rendering', () => {
        it('renders the main image', () => {
            render(<ProductGallery {...mockProps} />);
            const mainImage = screen.getByAltText('Test Product - Image 1');
            expect(mainImage).toBeInTheDocument();
            expect(mainImage).toHaveAttribute('src', mockProps.mainImage);
        });

        it('renders image counter when multiple images exist', () => {
            render(<ProductGallery {...mockProps} />);
            expect(screen.getByText('1 / 3')).toBeInTheDocument();
        });

        it('does not render navigation buttons when only one image', () => {
            render(
                <ProductGallery
                    mainImage={mockProps.mainImage}
                    productTitle={mockProps.productTitle}
                />,
            );
            expect(screen.queryByText('1 / 1')).not.toBeInTheDocument();
        });

        it('renders Screenshots button', () => {
            render(<ProductGallery {...mockProps} />);
            expect(screen.getByText('Screenshots')).toBeInTheDocument();
        });
    });

    describe('Live Preview', () => {
        it('renders Live Preview button when URL provided', () => {
            render(
                <ProductGallery
                    {...mockProps}
                    livePreviewUrl="https://example.com/demo"
                />,
            );
            expect(screen.getByText('Live Preview')).toBeInTheDocument();
        });

        it('does not render Live Preview button when URL not provided', () => {
            render(<ProductGallery {...mockProps} />);
            expect(screen.queryByText('Live Preview')).not.toBeInTheDocument();
        });

        it('opens live preview in new tab when clicked', () => {
            const livePreviewUrl = 'https://example.com/demo';
            render(
                <ProductGallery
                    {...mockProps}
                    livePreviewUrl={livePreviewUrl}
                />,
            );

            const livePreviewButton = screen.getByText('Live Preview');
            fireEvent.click(livePreviewButton);

            expect(mockWindowOpen).toHaveBeenCalledWith(
                livePreviewUrl,
                '_blank',
            );
        });
    });

    describe('Navigation', () => {
        it('navigates to next image when Next button clicked', () => {
            render(<ProductGallery {...mockProps} />);

            const nextButton = screen.getAllByRole('button', {
                name: /next image/i,
            })[0];
            fireEvent.click(nextButton);

            const updatedImage = screen.getByAltText('Test Product - Image 2');
            expect(updatedImage).toHaveAttribute(
                'src',
                mockProps.galleryImages[0],
            );
            expect(screen.getByText('2 / 3')).toBeInTheDocument();
        });

        it('navigates to previous image when Previous button clicked', () => {
            render(<ProductGallery {...mockProps} />);

            // First go to image 2
            const nextButton = screen.getAllByRole('button', {
                name: /next image/i,
            })[0];
            fireEvent.click(nextButton);

            // Then go back
            const prevButton = screen.getAllByRole('button', {
                name: /previous image/i,
            })[0];
            fireEvent.click(prevButton);

            const mainImage = screen.getByAltText('Test Product - Image 1');
            expect(mainImage).toHaveAttribute('src', mockProps.mainImage);
            expect(screen.getByText('1 / 3')).toBeInTheDocument();
        });

        it('wraps to last image when clicking Previous on first image', () => {
            render(<ProductGallery {...mockProps} />);

            const prevButton = screen.getAllByRole('button', {
                name: /previous image/i,
            })[0];
            fireEvent.click(prevButton);

            const lastImage = screen.getByAltText('Test Product - Image 3');
            expect(lastImage).toHaveAttribute(
                'src',
                mockProps.galleryImages[1],
            );
            expect(screen.getByText('3 / 3')).toBeInTheDocument();
        });

        it('wraps to first image when clicking Next on last image', () => {
            render(<ProductGallery {...mockProps} />);

            // Navigate to last image
            const nextButton = screen.getAllByRole('button', {
                name: /next image/i,
            })[0];
            fireEvent.click(nextButton);
            fireEvent.click(nextButton);

            // Click next again to wrap around
            fireEvent.click(nextButton);

            const mainImage = screen.getByAltText('Test Product - Image 1');
            expect(mainImage).toHaveAttribute('src', mockProps.mainImage);
            expect(screen.getByText('1 / 3')).toBeInTheDocument();
        });
    });

    describe('Lightbox', () => {
        it('opens lightbox when Screenshots button clicked', async () => {
            render(<ProductGallery {...mockProps} />);

            const screenshotsButton = screen.getByText('Screenshots');
            fireEvent.click(screenshotsButton);

            await waitFor(() => {
                expect(screen.getByRole('dialog')).toBeInTheDocument();
            });
        });

        it('opens lightbox when zoom button clicked', async () => {
            render(<ProductGallery {...mockProps} />);

            const zoomButton = screen.getByRole('button', {
                name: /view fullscreen/i,
            });
            fireEvent.click(zoomButton);

            await waitFor(() => {
                expect(screen.getByRole('dialog')).toBeInTheDocument();
            });
        });

        it('renders thumbnails in lightbox when multiple images', async () => {
            render(<ProductGallery {...mockProps} />);

            const screenshotsButton = screen.getByText('Screenshots');
            fireEvent.click(screenshotsButton);

            await waitFor(() => {
                const thumbnails = screen.getAllByAltText(/thumbnail/i);
                expect(thumbnails).toHaveLength(3);
            });
        });

        it('selects image when thumbnail clicked', async () => {
            render(<ProductGallery {...mockProps} />);

            const screenshotsButton = screen.getByText('Screenshots');
            fireEvent.click(screenshotsButton);

            await waitFor(() => {
                const thumbnails = screen.getAllByAltText(/thumbnail/i);
                fireEvent.click(thumbnails[1]);

                const selectedImage = screen.getAllByAltText(
                    'Test Product - Image 2',
                )[0];
                expect(selectedImage).toHaveAttribute(
                    'src',
                    mockProps.galleryImages[0],
                );
            });
        });
    });

    describe('Keyboard Navigation', () => {
        it('navigates with ArrowRight key when lightbox open', async () => {
            render(<ProductGallery {...mockProps} />);

            const screenshotsButton = screen.getByText('Screenshots');
            fireEvent.click(screenshotsButton);

            await waitFor(() => {
                expect(screen.getByRole('dialog')).toBeInTheDocument();
            });

            fireEvent.keyDown(window, { key: 'ArrowRight' });

            await waitFor(() => {
                expect(screen.getAllByText('2 / 3')[0]).toBeInTheDocument();
            });
        });

        it('navigates with ArrowLeft key when lightbox open', async () => {
            render(<ProductGallery {...mockProps} />);

            const screenshotsButton = screen.getByText('Screenshots');
            fireEvent.click(screenshotsButton);

            await waitFor(() => {
                expect(screen.getByRole('dialog')).toBeInTheDocument();
            });

            fireEvent.keyDown(window, { key: 'ArrowLeft' });

            await waitFor(() => {
                expect(screen.getAllByText('3 / 3')[0]).toBeInTheDocument();
            });
        });
    });

    describe('Custom Styling', () => {
        it('applies custom className', () => {
            const { container } = render(
                <ProductGallery {...mockProps} className="custom-class" />,
            );
            expect(
                container.querySelector('.custom-class'),
            ).toBeInTheDocument();
        });
    });
});
