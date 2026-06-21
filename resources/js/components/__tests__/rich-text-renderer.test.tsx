import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RichTextRenderer } from '../rich-text-renderer';

describe('RichTextRenderer', () => {
    describe('Type Detection', () => {
        it('detects HTML content automatically', () => {
            const htmlContent = '<h1>Hello World</h1><p>This is a test.</p>';
            const { container } = render(
                <RichTextRenderer content={htmlContent} />,
            );
            expect(container.querySelector('h1')).toBeInTheDocument();
            expect(screen.getByText('Hello World')).toBeInTheDocument();
        });

        it('detects Markdown content automatically', () => {
            const markdownContent = '# Hello World\n\nThis is a test.';
            const { container } = render(
                <RichTextRenderer content={markdownContent} />,
            );
            expect(container.querySelector('h1')).toBeInTheDocument();
            expect(screen.getByText('Hello World')).toBeInTheDocument();
        });

        it('renders as HTML when type is explicitly "html"', () => {
            const htmlContent = '<strong>Bold text</strong>';
            render(<RichTextRenderer content={htmlContent} type="html" />);
            expect(screen.getByText('Bold text')).toBeInTheDocument();
        });

        it('renders as Markdown when type is explicitly "markdown"', () => {
            const markdownContent = '**Bold text**';
            render(
                <RichTextRenderer content={markdownContent} type="markdown" />,
            );
            expect(screen.getByText('Bold text')).toBeInTheDocument();
        });
    });

    describe('HTML Rendering', () => {
        it('renders headings', () => {
            const content = '<h1>Heading 1</h1><h2>Heading 2</h2>';
            const { container } = render(
                <RichTextRenderer content={content} type="html" />,
            );
            expect(container.querySelector('h1')).toHaveTextContent(
                'Heading 1',
            );
            expect(container.querySelector('h2')).toHaveTextContent(
                'Heading 2',
            );
        });

        it('renders paragraphs', () => {
            const content = '<p>First paragraph</p><p>Second paragraph</p>';
            render(<RichTextRenderer content={content} type="html" />);
            expect(screen.getByText('First paragraph')).toBeInTheDocument();
            expect(screen.getByText('Second paragraph')).toBeInTheDocument();
        });

        it('renders links', () => {
            const content = '<a href="https://example.com">Link text</a>';
            render(<RichTextRenderer content={content} type="html" />);
            const link = screen.getByText('Link text');
            expect(link).toHaveAttribute('href', 'https://example.com');
        });

        it('sanitizes dangerous HTML', () => {
            const dangerousContent =
                '<script>alert("XSS")</script><p>Safe content</p>';
            const { container } = render(
                <RichTextRenderer content={dangerousContent} type="html" />,
            );
            expect(container.querySelector('script')).not.toBeInTheDocument();
            expect(screen.getByText('Safe content')).toBeInTheDocument();
        });

        it('strips unwanted attributes', () => {
            const content = '<p onclick="alert(\'XSS\')">Text</p>';
            const { container } = render(
                <RichTextRenderer content={content} type="html" />,
            );
            const paragraph = container.querySelector('p');
            expect(paragraph).not.toHaveAttribute('onclick');
        });
    });

    describe('Markdown Rendering', () => {
        it('renders headings', () => {
            const content = '# Heading 1\n\n## Heading 2';
            const { container } = render(
                <RichTextRenderer content={content} type="markdown" />,
            );
            expect(container.querySelector('h1')).toHaveTextContent(
                'Heading 1',
            );
            expect(container.querySelector('h2')).toHaveTextContent(
                'Heading 2',
            );
        });

        it('renders bold text', () => {
            const content = '**Bold text**';
            render(<RichTextRenderer content={content} type="markdown" />);
            expect(screen.getByText('Bold text')).toBeInTheDocument();
        });

        it('renders italic text', () => {
            const content = '*Italic text*';
            render(<RichTextRenderer content={content} type="markdown" />);
            expect(screen.getByText('Italic text')).toBeInTheDocument();
        });

        it('renders lists', () => {
            const content = '- Item 1\n- Item 2\n- Item 3';
            const { container } = render(
                <RichTextRenderer content={content} type="markdown" />,
            );
            expect(container.querySelector('ul')).toBeInTheDocument();
            expect(screen.getByText('Item 1')).toBeInTheDocument();
            expect(screen.getByText('Item 2')).toBeInTheDocument();
        });

        it('renders links with target="_blank"', () => {
            const content = '[Link text](https://example.com)';
            render(<RichTextRenderer content={content} type="markdown" />);
            const link = screen.getByText('Link text');
            expect(link).toHaveAttribute('href', 'https://example.com');
            expect(link).toHaveAttribute('target', '_blank');
            expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        });

        it('renders code blocks', () => {
            const content = '```\ncode block\n```';
            const { container } = render(
                <RichTextRenderer content={content} type="markdown" />,
            );
            expect(container.querySelector('pre')).toBeInTheDocument();
            expect(container.querySelector('code')).toBeInTheDocument();
        });
    });

    describe('Custom Styling', () => {
        it('applies custom className', () => {
            const content = 'Test content';
            const { container } = render(
                <RichTextRenderer content={content} className="custom-class" />,
            );
            expect(
                container.querySelector('.custom-class'),
            ).toBeInTheDocument();
        });

        it('applies prose styling classes', () => {
            const content = 'Test content';
            const { container } = render(
                <RichTextRenderer content={content} />,
            );
            const proseContainer = container.querySelector('.prose');
            expect(proseContainer).toBeInTheDocument();
        });
    });
});
