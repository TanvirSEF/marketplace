import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Toggle } from '@/components/ui/toggle';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { Editor } from '@tiptap/react';
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    ChevronDown,
    Code,
    Code2,
    Columns3,
    GripHorizontal,
    Heading1,
    Heading2,
    Heading3,
    Heading4,
    Highlighter,
    Image as ImageIcon,
    Italic,
    Link2,
    List,
    ListOrdered,
    Maximize,
    Minimize,
    Quote,
    Redo,
    Rows3,
    Strikethrough,
    Table,
    TableCellsMerge,
    TableCellsSplit,
    Trash2,
    Underline,
    Undo,
} from 'lucide-react';
import { useCallback, useState } from 'react';

interface EditorToolbarProps {
    editor: Editor;
    disabled?: boolean;
    isFullscreen?: boolean;
    onToggleFullscreen?: () => void;
}

function ToolbarButton({
    onClick,
    isActive,
    disabled,
    tooltip,
    children,
}: {
    onClick: () => void;
    isActive?: boolean;
    disabled?: boolean;
    tooltip: string;
    children: React.ReactNode;
}) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Toggle
                    size="sm"
                    pressed={isActive}
                    onPressedChange={onClick}
                    disabled={disabled}
                    className={cn(
                        'h-8 w-8 p-0',
                        isActive && 'bg-accent text-accent-foreground'
                    )}
                >
                    {children}
                </Toggle>
            </TooltipTrigger>
            <TooltipContent side="bottom">{tooltip}</TooltipContent>
        </Tooltip>
    );
}

function ToolbarSeparator() {
    return <Separator orientation="vertical" className="mx-1 h-6" />;
}

export function EditorToolbar({
    editor,
    disabled = false,
    isFullscreen = false,
    onToggleFullscreen,
}: EditorToolbarProps) {
    const [linkDialogOpen, setLinkDialogOpen] = useState(false);
    const [linkUrl, setLinkUrl] = useState('');
    const [imageDialogOpen, setImageDialogOpen] = useState(false);
    const [imageUrl, setImageUrl] = useState('');
    const [imageAlt, setImageAlt] = useState('');

    // Text formatting
    const setBold = useCallback(() => editor.chain().focus().toggleBold().run(), [editor]);
    const setItalic = useCallback(() => editor.chain().focus().toggleItalic().run(), [editor]);
    const setUnderline = useCallback(() => editor.chain().focus().toggleUnderline().run(), [editor]);
    const setStrike = useCallback(() => editor.chain().focus().toggleStrike().run(), [editor]);
    const setCode = useCallback(() => editor.chain().focus().toggleCode().run(), [editor]);
    const setHighlight = useCallback(() => editor.chain().focus().toggleHighlight().run(), [editor]);

    // Headings
    const setHeading = useCallback(
        (level: 1 | 2 | 3 | 4 | 5 | 6) => {
            editor.chain().focus().toggleHeading({ level }).run();
        },
        [editor]
    );
    const setParagraph = useCallback(() => editor.chain().focus().setParagraph().run(), [editor]);

    // Lists
    const toggleBulletList = useCallback(() => editor.chain().focus().toggleBulletList().run(), [editor]);
    const toggleOrderedList = useCallback(() => editor.chain().focus().toggleOrderedList().run(), [editor]);

    // Text alignment
    const setTextAlign = useCallback(
        (alignment: 'left' | 'center' | 'right' | 'justify') => {
            editor.chain().focus().setTextAlign(alignment).run();
        },
        [editor]
    );

    // Block elements
    const toggleBlockquote = useCallback(() => editor.chain().focus().toggleBlockquote().run(), [editor]);
    const toggleCodeBlock = useCallback(() => editor.chain().focus().toggleCodeBlock().run(), [editor]);
    const setHorizontalRule = useCallback(() => editor.chain().focus().setHorizontalRule().run(), [editor]);

    // Table
    const insertTable = useCallback(() => {
        editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    }, [editor]);

    const addColumnBefore = useCallback(() => editor.chain().focus().addColumnBefore().run(), [editor]);
    const addColumnAfter = useCallback(() => editor.chain().focus().addColumnAfter().run(), [editor]);
    const deleteColumn = useCallback(() => editor.chain().focus().deleteColumn().run(), [editor]);
    const addRowBefore = useCallback(() => editor.chain().focus().addRowBefore().run(), [editor]);
    const addRowAfter = useCallback(() => editor.chain().focus().addRowAfter().run(), [editor]);
    const deleteRow = useCallback(() => editor.chain().focus().deleteRow().run(), [editor]);
    const deleteTable = useCallback(() => editor.chain().focus().deleteTable().run(), [editor]);
    const mergeCells = useCallback(() => editor.chain().focus().mergeCells().run(), [editor]);
    const splitCell = useCallback(() => editor.chain().focus().splitCell().run(), [editor]);

    // Link handling
    const openLinkDialog = useCallback(() => {
        const previousUrl = editor.getAttributes('link').href;
        setLinkUrl(previousUrl || '');
        setLinkDialogOpen(true);
    }, [editor]);

    const setLink = useCallback(() => {
        if (linkUrl === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
        } else {
            editor
                .chain()
                .focus()
                .extendMarkRange('link')
                .setLink({ href: linkUrl, target: '_blank' })
                .run();
        }
        setLinkDialogOpen(false);
        setLinkUrl('');
    }, [editor, linkUrl]);

    const unsetLink = useCallback(() => {
        editor.chain().focus().unsetLink().run();
    }, [editor]);

    // Image handling
    const openImageDialog = useCallback(() => {
        setImageUrl('');
        setImageAlt('');
        setImageDialogOpen(true);
    }, []);

    const setImage = useCallback(() => {
        if (imageUrl) {
            editor.chain().focus().setImage({ src: imageUrl, alt: imageAlt }).run();
        }
        setImageDialogOpen(false);
        setImageUrl('');
        setImageAlt('');
    }, [editor, imageUrl, imageAlt]);

    // History
    const undo = useCallback(() => editor.chain().focus().undo().run(), [editor]);
    const redo = useCallback(() => editor.chain().focus().redo().run(), [editor]);

    const isTableActive = editor.isActive('table');

    return (
        <>
            <div className="flex flex-wrap items-center gap-1 border-b bg-muted/30 px-2 py-2">
                {/* History */}
                <ToolbarButton onClick={undo} disabled={disabled || !editor.can().undo()} tooltip="Undo (Ctrl+Z)">
                    <Undo className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton onClick={redo} disabled={disabled || !editor.can().redo()} tooltip="Redo (Ctrl+Y)">
                    <Redo className="h-4 w-4" />
                </ToolbarButton>

                <ToolbarSeparator />

                {/* Text Style Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 gap-1 px-2">
                            <span className="text-sm">
                                {editor.isActive('heading', { level: 1 })
                                    ? 'Heading 1'
                                    : editor.isActive('heading', { level: 2 })
                                      ? 'Heading 2'
                                      : editor.isActive('heading', { level: 3 })
                                        ? 'Heading 3'
                                        : editor.isActive('heading', { level: 4 })
                                          ? 'Heading 4'
                                          : 'Paragraph'}
                            </span>
                            <ChevronDown className="h-3 w-3" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuItem onClick={setParagraph}>
                            <span className="text-base">Paragraph</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setHeading(1)}>
                            <Heading1 className="mr-2 h-4 w-4" />
                            <span className="text-2xl font-bold">Heading 1</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setHeading(2)}>
                            <Heading2 className="mr-2 h-4 w-4" />
                            <span className="text-xl font-bold">Heading 2</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setHeading(3)}>
                            <Heading3 className="mr-2 h-4 w-4" />
                            <span className="text-lg font-bold">Heading 3</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setHeading(4)}>
                            <Heading4 className="mr-2 h-4 w-4" />
                            <span className="text-base font-bold">Heading 4</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <ToolbarSeparator />

                {/* Text Formatting */}
                <ToolbarButton
                    onClick={setBold}
                    isActive={editor.isActive('bold')}
                    disabled={disabled}
                    tooltip="Bold (Ctrl+B)"
                >
                    <Bold className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={setItalic}
                    isActive={editor.isActive('italic')}
                    disabled={disabled}
                    tooltip="Italic (Ctrl+I)"
                >
                    <Italic className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={setUnderline}
                    isActive={editor.isActive('underline')}
                    disabled={disabled}
                    tooltip="Underline (Ctrl+U)"
                >
                    <Underline className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={setStrike}
                    isActive={editor.isActive('strike')}
                    disabled={disabled}
                    tooltip="Strikethrough"
                >
                    <Strikethrough className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={setCode}
                    isActive={editor.isActive('code')}
                    disabled={disabled}
                    tooltip="Inline Code"
                >
                    <Code className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={setHighlight}
                    isActive={editor.isActive('highlight')}
                    disabled={disabled}
                    tooltip="Highlight"
                >
                    <Highlighter className="h-4 w-4" />
                </ToolbarButton>

                <ToolbarSeparator />

                {/* Lists */}
                <ToolbarButton
                    onClick={toggleBulletList}
                    isActive={editor.isActive('bulletList')}
                    disabled={disabled}
                    tooltip="Bullet List"
                >
                    <List className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={toggleOrderedList}
                    isActive={editor.isActive('orderedList')}
                    disabled={disabled}
                    tooltip="Numbered List"
                >
                    <ListOrdered className="h-4 w-4" />
                </ToolbarButton>

                <ToolbarSeparator />

                {/* Alignment */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <AlignLeft className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuItem onClick={() => setTextAlign('left')}>
                            <AlignLeft className="mr-2 h-4 w-4" /> Left
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTextAlign('center')}>
                            <AlignCenter className="mr-2 h-4 w-4" /> Center
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTextAlign('right')}>
                            <AlignRight className="mr-2 h-4 w-4" /> Right
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setTextAlign('justify')}>
                            <AlignJustify className="mr-2 h-4 w-4" /> Justify
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <ToolbarSeparator />

                {/* Block Elements */}
                <ToolbarButton
                    onClick={toggleBlockquote}
                    isActive={editor.isActive('blockquote')}
                    disabled={disabled}
                    tooltip="Quote"
                >
                    <Quote className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton
                    onClick={toggleCodeBlock}
                    isActive={editor.isActive('codeBlock')}
                    disabled={disabled}
                    tooltip="Code Block"
                >
                    <Code2 className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton onClick={setHorizontalRule} disabled={disabled} tooltip="Horizontal Rule">
                    <GripHorizontal className="h-4 w-4" />
                </ToolbarButton>

                <ToolbarSeparator />

                {/* Link */}
                <ToolbarButton
                    onClick={openLinkDialog}
                    isActive={editor.isActive('link')}
                    disabled={disabled}
                    tooltip="Add Link"
                >
                    <Link2 className="h-4 w-4" />
                </ToolbarButton>

                {/* Image */}
                <ToolbarButton onClick={openImageDialog} disabled={disabled} tooltip="Add Image">
                    <ImageIcon className="h-4 w-4" />
                </ToolbarButton>

                <ToolbarSeparator />

                {/* Table */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="sm"
                            className={cn('h-8 w-8 p-0', isTableActive && 'bg-accent')}
                        >
                            <Table className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuItem onClick={insertTable}>
                            <Table className="mr-2 h-4 w-4" /> Insert Table
                        </DropdownMenuItem>
                        {isTableActive && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={addColumnBefore}>
                                    <Columns3 className="mr-2 h-4 w-4" /> Add Column Before
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={addColumnAfter}>
                                    <Columns3 className="mr-2 h-4 w-4" /> Add Column After
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={deleteColumn}>
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Column
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={addRowBefore}>
                                    <Rows3 className="mr-2 h-4 w-4" /> Add Row Before
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={addRowAfter}>
                                    <Rows3 className="mr-2 h-4 w-4" /> Add Row After
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={deleteRow}>
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Row
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={mergeCells}>
                                    <TableCellsMerge className="mr-2 h-4 w-4" /> Merge Cells
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={splitCell}>
                                    <TableCellsSplit className="mr-2 h-4 w-4" /> Split Cell
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={deleteTable} className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Table
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* Spacer */}
                <div className="flex-1" />

                {/* Fullscreen */}
                {onToggleFullscreen && (
                    <ToolbarButton onClick={onToggleFullscreen} tooltip={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
                        {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                    </ToolbarButton>
                )}
            </div>

            {/* Link Dialog */}
            <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Link</DialogTitle>
                        <DialogDescription>Enter the URL for the link.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="link-url">URL</Label>
                            <Input
                                id="link-url"
                                type="url"
                                placeholder="https://example.com"
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && setLink()}
                            />
                        </div>
                    </div>
                    <DialogFooter className="flex-col gap-2 sm:flex-row">
                        {editor.isActive('link') && (
                            <Button variant="destructive" onClick={() => { unsetLink(); setLinkDialogOpen(false); }}>
                                Remove Link
                            </Button>
                        )}
                        <Button onClick={setLink}>Save</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Image Dialog */}
            <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Image</DialogTitle>
                        <DialogDescription>Enter the image URL and optional alt text.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="image-url">Image URL</Label>
                            <Input
                                id="image-url"
                                type="url"
                                placeholder="https://example.com/image.jpg"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="image-alt">Alt Text (optional)</Label>
                            <Input
                                id="image-alt"
                                placeholder="Image description"
                                value={imageAlt}
                                onChange={(e) => setImageAlt(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && setImage()}
                            />
                        </div>
                        {imageUrl && (
                            <div className="space-y-2">
                                <Label>Preview</Label>
                                <img
                                    src={imageUrl}
                                    alt={imageAlt || 'Preview'}
                                    className="w-full h-32 object-cover rounded-md border"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = '/placeholder.png';
                                    }}
                                />
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button onClick={setImage} disabled={!imageUrl}>
                            Insert Image
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
