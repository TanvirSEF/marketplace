import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { AlertCircle, Ban, CheckCircle, Trash2, Users } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Admin',
        href: '/admin/dashboard',
    },
    {
        title: 'Users',
        href: '/admin/users',
    },
];

interface User {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'banned';
    roles: Array<{
        name: string;
    }>;
    created_at: string;
}

interface UsersIndexProps {
    users: {
        data: User[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

const statusConfig = {
    active: {
        label: 'Active',
        variant: 'default' as const,
        icon: CheckCircle,
    },
    banned: {
        label: 'Banned',
        variant: 'destructive' as const,
        icon: Ban,
    },
};

export default function UsersIndex({ users }: UsersIndexProps) {
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleToggleStatus = (user: User) => {
        setIsProcessing(true);
        const newStatus = user.status === 'active' ? 'banned' : 'active';

        router.patch(
            `/api/admin/users/${user.id}/status`,
            {
                status: newStatus,
            },
            {
                onSuccess: () => {
                    setIsProcessing(false);
                    router.reload();
                },
                onError: () => {
                    setIsProcessing(false);
                },
            },
        );
    };

    const handleDelete = () => {
        if (!selectedUser) return;

        setIsProcessing(true);
        router.delete(`/api/admin/users/${selectedUser.id}`, {
            onSuccess: () => {
                setIsProcessing(false);
                setDeleteDialogOpen(false);
                setSelectedUser(null);
                router.reload();
            },
            onError: () => {
                setIsProcessing(false);
            },
        });
    };

    const openDeleteDialog = (user: User) => {
        setSelectedUser(user);
        setDeleteDialogOpen(true);
    };

    const isAdmin = (user: User) => {
        return user.roles.some((role) => role.name === 'admin');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Users" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Manage Users
                        </h1>
                        <p className="text-muted-foreground">
                            View and manage user accounts.
                        </p>
                    </div>
                    <Badge variant="secondary" className="gap-1">
                        <Users className="h-3 w-3" />
                        {users.total} Total
                    </Badge>
                </div>

                {/* Users Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            All Users
                        </CardTitle>
                        <CardDescription>
                            Manage user accounts and permissions
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Roles</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Joined</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            No users found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    users.data.map((user) => {
                                        const StatusIcon =
                                            statusConfig[user.status].icon;
                                        const userIsAdmin = isAdmin(user);

                                        return (
                                            <TableRow key={user.id}>
                                                <TableCell>
                                                    <div className="font-medium">
                                                        {user.name}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {user.email}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex gap-1">
                                                        {user.roles.map(
                                                            (role) => (
                                                                <Badge
                                                                    key={
                                                                        role.name
                                                                    }
                                                                    variant="outline"
                                                                    className="text-xs"
                                                                >
                                                                    {role.name}
                                                                </Badge>
                                                            ),
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            statusConfig[
                                                                user.status
                                                            ].variant
                                                        }
                                                        className="gap-1"
                                                    >
                                                        <StatusIcon className="h-3 w-3" />
                                                        {
                                                            statusConfig[
                                                                user.status
                                                            ].label
                                                        }
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {new Date(
                                                        user.created_at,
                                                    ).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {!userIsAdmin && (
                                                            <>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        handleToggleStatus(
                                                                            user,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        isProcessing
                                                                    }
                                                                >
                                                                    {user.status ===
                                                                    'active' ? (
                                                                        <Ban className="h-4 w-4 text-red-500" />
                                                                    ) : (
                                                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                                                    )}
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        openDeleteDialog(
                                                                            user,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        isProcessing
                                                                    }
                                                                >
                                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                                </Button>
                                                            </>
                                                        )}
                                                        {userIsAdmin && (
                                                            <span className="text-sm text-muted-foreground">
                                                                Admin
                                                            </span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 text-red-500" />
                            Delete User
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this user? This
                            action cannot be undone. All associated data will be
                            permanently removed.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedUser && (
                        <div className="py-4">
                            <div className="rounded-md bg-muted p-3">
                                <div className="font-medium">
                                    {selectedUser.name}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    {selectedUser.email}
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                            disabled={isProcessing}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isProcessing}
                        >
                            Delete User
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
