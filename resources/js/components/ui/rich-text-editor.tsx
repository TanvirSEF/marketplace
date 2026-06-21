import { cn } from '@/lib/utils';
import CharacterCount from '@tiptap/extension-character-count';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Table from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import {
    EditorContent,
    useEditor,
    type Editor,
    type EditorOptions,
} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { lowlight } from 'lowlight';
import { useCallback, useEffect, useState } from 'react';
import { EditorToolbar } from './editor-toolbar';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    editorClassName?: string;
    disabled?: boolean;
    maxHeight?: string;
    minHeight?: string;
    showCharacterCount?: boolean;
    maxLength?: number;
}

export function RichTextEditor({
    value,
    onChange,
    placeholder = 'Write something amazing...',
    className,
    editorClassName,
    disabled = false,
    maxHeight = '500px',
    minHeight = '300px',
    showCharacterCount = true,
    maxLength,
}: RichTextEditorProps) {
    const [isFullscreen, setIsFullscreen] = useState(false);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                codeBlock: false,
            }),
            Underline,
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-primary underline hover:text-primary/80 cursor-pointer',
                },
            }),
            Image.configure({
                HTMLAttributes: {
                    class: 'max-w-full h-auto rounded-lg border',
                },
                inline: false,
            }),
            TextAlign.configure({
                types: ['heading', 'paragraph'],
                alignments: ['left', 'center', 'right', 'justify'],
            }),
            Highlight.configure({
                multicolor: true,
            }),
            CodeBlockLowlight.configure({
                lowlight,
                HTMLAttributes: {
                    class: 'rounded-lg border bg-muted p-4 font-mono text-sm',
                },
            }),
            Table.configure({
                resizable: true,
                HTMLAttributes: {
                    class: 'border-collapse table-auto w-full',
                },
            }),
            TableRow,
            TableHeader,
            TableCell,
            Placeholder.configure({
                placeholder,
            }),
            CharacterCount,
        ],
        content: value,
        editable: !disabled,
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            onChange(html);
        },
        editorProps: {
            attributes: {
                class: cn(
                    'prose prose-gray dark:prose-invert max-w-none focus:outline-none',
                    'prose-headings:font-semibold prose-headings:tracking-tight',
                    'prose-h1:text-3xl prose-h1:mb-4',
                    'prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4',
                    'prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3',
                    'prose-h4:text-lg prose-h4:mt-4 prose-h4:mb-2',
                    'prose-p:text-base prose-p:leading-7 prose-p:my-2',
                    'prose-a:text-primary prose-a:no-underline hover:prose-a:underline',
                    'prose-strong:font-semibold prose-strong:text-foreground',
                    'prose-code:text-sm prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none',
                    'prose-pre:bg-muted prose-pre:border prose-pre:rounded-lg prose-pre:p-4',
                    'prose-img:rounded-lg prose-img:border prose-img:shadow-sm',
                    'prose-ul:list-disc prose-ul:pl-6 prose-ul:my-2',
                    'prose-ol:list-decimal prose-ol:pl-6 prose-ol:my-2',
                    'prose-li:my-1',
                    'prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-muted-foreground',
                    'prose-hr:border-border prose-hr:my-4',
                    editorClassName
                ),
            },
        },
    } as Partial<EditorOptions>);

    // Sync external value changes to editor
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value, false);
        }
    }, [value, editor]);

    // Update editable state when disabled changes
    useEffect(() => {
        if (editor) {
            editor.setEditable(!disabled);
        }
    }, [disabled, editor]);

    const toggleFullscreen = useCallback(() => {
        setIsFullscreen((prev) => !prev);
    }, []);

    if (!editor) {
        return (
            <div
                className={cn(
                    'rounded-md border bg-background animate-pulse',
                    className
                )}
                style={{ minHeight }}
            >
                <div className="h-12 border-b bg-muted/50" />
                <div className="p-4 space-y-3">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                    <div className="h-4 bg-muted rounded w-5/6" />
                </div>
            </div>
        );
    }

    const characterCount = editor.storage.characterCount;
    const wordCount = editor.storage.characterCount.words();

    return (
        <div
            className={cn(
                'rounded-md border bg-background overflow-hidden',
                isFullscreen &&
                    'fixed inset-0 z-50 rounded-none border-0',
                className
            )}
        >
            <EditorToolbar
                editor={editor}
                disabled={disabled}
                isFullscreen={isFullscreen}
                onToggleFullscreen={toggleFullscreen}
            />

            <div
                className={cn(
                    'overflow-auto p-4',
                    disabled && 'opacity-50 cursor-not-allowed'
                )}
                style={{
                    maxHeight: isFullscreen ? 'calc(100vh - 120px)' : maxHeight,
                    minHeight: isFullscreen ? 'calc(100vh - 120px)' : minHeight,
                }}
            >
                <EditorContent editor={editor} />
            </div>

            {showCharacterCount && (
                <div className="flex items-center justify-between px-4 py-2 border-t text-xs text-muted-foreground">
                    <div className="flex items-center gap-4">
                        <span>
                            {characterCount.characters()} characters
                        </span>
                        <span>{wordCount} words</span>
                    </div>
                    {maxLength && (
                        <span
                            className={cn(
                                characterCount.characters() > maxLength
                                    ? 'text-destructive'
                                    : ''
                            )}
                        >
                            {characterCount.characters()}/{maxLength}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}

export { type Editor };
