import { cn } from '@/lib/utils';
import DOMPurify from 'dompurify';
import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';

interface RichTextRendererProps {
    content: string;
    type?: 'html' | 'markdown' | 'auto';
    className?: string;
}

export function RichTextRenderer({
    content,
    type = 'auto',
    className,
}: RichTextRendererProps) {
    const detectedType = useMemo(() => {
        if (type !== 'auto') return type;

        const hasHtmlTags = /<[^>]+>/.test(content);
        const hasMarkdownSyntax = /[*_#`[\]]/g.test(content);

        if (hasHtmlTags) return 'html';
        if (hasMarkdownSyntax) return 'markdown';

        return 'markdown';
    }, [content, type]);

    const sanitizedHtml = useMemo(() => {
        if (detectedType !== 'html') return '';

        return DOMPurify.sanitize(content, {
            ALLOWED_TAGS: [
                'h1',
                'h2',
                'h3',
                'h4',
                'h5',
                'h6',
                'p',
                'br',
                'strong',
                'em',
                'u',
                'strike',
                's',
                'del',
                'a',
                'ul',
                'ol',
                'li',
                'blockquote',
                'code',
                'pre',
                'img',
                'table',
                'thead',
                'tbody',
                'tr',
                'th',
                'td',
                'div',
                'span',
                'hr',
            ],
            ALLOWED_ATTR: [
                'href',
                'target',
                'rel',
                'src',
                'alt',
                'title',
                'class',
                'id',
                'width',
                'height',
            ],
            ALLOWED_URI_REGEXP:
                /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp):|[^a-z]|[a-z+.-]+(?:[^a-z+.-:]|$))/i,
        });
    }, [content, detectedType]);

    return (
        <div
            className={cn(
                'prose prose-gray dark:prose-invert max-w-none',
                'prose-headings:font-semibold prose-headings:tracking-tight',
                'prose-h1:text-3xl prose-h1:mb-4',
                'prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4',
                'prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3',
                'prose-p:text-base prose-p:leading-7 prose-p:mb-4',
                'prose-a:text-primary prose-a:no-underline hover:prose-a:underline',
                'prose-strong:font-semibold prose-strong:text-foreground',
                'prose-code:text-sm prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded',
                'prose-pre:bg-muted prose-pre:border prose-pre:rounded-lg prose-pre:p-4',
                'prose-img:rounded-lg prose-img:border prose-img:shadow-sm',
                'prose-ul:list-disc prose-ul:pl-6 prose-ul:my-4',
                'prose-ol:list-decimal prose-ol:pl-6 prose-ol:my-4',
                'prose-li:my-2',
                'prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4 prose-blockquote:italic',
                'prose-table:border-collapse prose-table:w-full',
                'prose-th:bg-muted prose-th:border prose-th:p-2 prose-th:font-semibold',
                'prose-td:border prose-td:p-2',
                className,
            )}
        >
            {detectedType === 'html' ? (
                <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
            ) : (
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw, rehypeSanitize]}
                    components={{
                        a: ({ ...props }) => (
                            <a
                                {...props}
                                target="_blank"
                                rel="noopener noreferrer"
                            />
                        ),
                        img: ({ ...props }) => (
                            <img
                                {...props}
                                loading="lazy"
                                className="h-auto max-w-full"
                            />
                        ),
                    }}
                >
                    {content}
                </ReactMarkdown>
            )}
        </div>
    );
}
