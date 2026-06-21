import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';

interface SearchBarProps {
    initialQuery?: string;
    placeholder?: string;
    size?: 'default' | 'lg';
    className?: string;
    onSearch?: (query: string) => void;
}

export function SearchBar({
    initialQuery = '',
    placeholder = 'Search for scripts, plugins, themes...',
    size = 'default',
    className,
    onSearch,
}: SearchBarProps) {
    const [query, setQuery] = useState(initialQuery);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (onSearch) {
            onSearch(query);
        } else {
            // Default behavior: navigate to search page
            router.get('/products', { search: query });
        }
    };

    return (
        <form onSubmit={handleSubmit} className={cn('relative', className)}>
            <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                    <Search
                        className={cn(
                            'absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground',
                            size === 'lg' ? 'h-5 w-5' : 'h-4 w-4',
                        )}
                    />
                    <Input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={placeholder}
                        className={cn(
                            'pl-10',
                            size === 'lg' && 'h-12 text-base',
                            size === 'default' && 'h-10',
                        )}
                    />
                </div>
                <Button
                    type="submit"
                    size={size === 'lg' ? 'lg' : 'default'}
                    className={cn(size === 'lg' && 'px-8')}
                >
                    Search
                </Button>
            </div>
        </form>
    );
}
