import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, router } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

interface InstallPageProps {
    step: number;
    db_connected?: boolean;
    db_config?: {
        db_host: string;
        db_port: string;
        db_database: string;
        db_username: string;
    } | null;
}

interface RequirementResult {
    php: { version: string; minimum: string; pass: boolean };
    extensions: Record<string, boolean>;
    folders: Record<string, boolean>;
    all_pass: boolean;
}

const STEPS = [
    { number: 1, label: 'Requirements' },
    { number: 2, label: 'Database' },
    { number: 3, label: 'Admin Account' },
    { number: 4, label: 'Finalize' },
];

function getCsrfToken(): string {
    return (
        document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content') || ''
    );
}

export default function InstallIndex(props: InstallPageProps) {
    const [currentStep, setCurrentStep] = useState(props.step);

    useEffect(() => {
        setCurrentStep(props.step);
    }, [props.step]);

    return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-[#0a0a0f] p-6 md:p-10">
            <Head title="Installation Wizard" />
            <div className="w-full max-w-2xl">
                <div className="mb-8 flex flex-col items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
                        <AppLogoIcon className="size-7 text-white" />
                    </div>
                    <div className="space-y-1 text-center">
                        <h1 className="text-xl font-semibold tracking-tight text-white">
                            Dev Market Installer
                        </h1>
                        <p className="text-sm text-zinc-400">
                            Set up your marketplace in a few steps
                        </p>
                    </div>
                </div>

                <StepIndicator currentStep={currentStep} />

                <Card className="border-white/[0.06] bg-white/[0.02] shadow-2xl shadow-black/40 backdrop-blur-xl">
                    {currentStep === 1 && (
                        <RequirementsStep
                            onContinue={() => router.get('/install/database')}
                        />
                    )}
                    {currentStep === 2 && (
                        <DatabaseStep
                            dbConnected={props.db_connected ?? false}
                            dbConfig={props.db_config}
                            onContinue={() => router.get('/install/admin')}
                            onBack={() => router.get('/install')}
                        />
                    )}
                    {currentStep === 3 && (
                        <AdminStep
                            onContinue={() => router.get('/install/finalize')}
                            onBack={() => router.get('/install/database')}
                        />
                    )}
                    {currentStep === 4 && (
                        <FinalizeStep
                            onBack={() => router.get('/install/admin')}
                        />
                    )}
                </Card>

                <p className="mt-6 text-center text-xs text-zinc-600">
                    Dev Market &copy; {new Date().getFullYear()} &middot;
                    Installation Wizard
                </p>
            </div>
        </div>
    );
}

function StepIndicator({ currentStep }: { currentStep: number }) {
    return (
        <div className="mb-6 flex items-center justify-center gap-2">
            {STEPS.map((s, i) => (
                <div key={s.number} className="flex items-center">
                    <div className="flex items-center gap-2">
                        <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-all duration-300 ${
                                currentStep > s.number
                                    ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/30'
                                    : currentStep === s.number
                                      ? 'bg-white/10 text-white ring-1 ring-white/20'
                                      : 'bg-white/[0.03] text-zinc-600 ring-1 ring-white/[0.06]'
                            }`}
                        >
                            {currentStep > s.number ? '✓' : s.number}
                        </div>
                        <span
                            className={`hidden text-xs font-medium sm:inline ${
                                currentStep >= s.number
                                    ? 'text-zinc-300'
                                    : 'text-zinc-600'
                            }`}
                        >
                            {s.label}
                        </span>
                    </div>
                    {i < STEPS.length - 1 && (
                        <div
                            className={`mx-2 h-px w-6 transition-colors duration-300 sm:w-10 ${
                                currentStep > s.number
                                    ? 'bg-emerald-500/30'
                                    : 'bg-white/[0.06]'
                            }`}
                        />
                    )}
                </div>
            ))}
        </div>
    );
}

function RequirementsStep({ onContinue }: { onContinue: () => void }) {
    const [data, setData] = useState<RequirementResult | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/install/requirements', {
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        })
            .then((res) => res.json())
            .then((json) => {
                setData(json);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    return (
        <>
            <CardHeader className="pb-2">
                <CardTitle className="text-white">
                    Environment &amp; Dependency Validation
                </CardTitle>
                <CardDescription className="text-zinc-400">
                    Verifying system requirements and PHP extensions
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                    </div>
                ) : data ? (
                    <>
                        <StatusSection
                            title="PHP Version"
                            items={{
                                [`PHP ${data.php.version} (min: ${data.php.minimum})`]:
                                    data.php.pass,
                            }}
                        />
                        <StatusSection
                            title="PHP Extensions"
                            items={data.extensions}
                        />
                        <StatusSection
                            title="Writable Paths"
                            items={data.folders}
                        />
                        <div className="flex justify-end pt-2">
                            <Button
                                onClick={onContinue}
                                disabled={!data.all_pass}
                                className="bg-white text-black hover:bg-zinc-200 disabled:opacity-40"
                            >
                                {data.all_pass
                                    ? 'All Checks Passed — Continue'
                                    : 'Fix Issues to Continue'}
                            </Button>
                        </div>
                    </>
                ) : (
                    <p className="text-center text-sm text-red-400">
                        Failed to load requirements.
                    </p>
                )}
            </CardContent>
        </>
    );
}

function StatusSection({
    title,
    items,
}: {
    title: string;
    items: Record<string, boolean>;
}) {
    return (
        <div className="space-y-2">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                {title}
            </h3>
            <div className="space-y-1.5 rounded-lg bg-white/[0.02] p-3 ring-1 ring-white/[0.06]">
                {Object.entries(items).map(([label, pass]) => (
                    <div
                        key={label}
                        className="flex items-center gap-3 text-sm"
                    >
                        <span
                            className={`inline-block h-2 w-2 rounded-full ${
                                pass
                                    ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50'
                                    : 'bg-red-400 shadow-sm shadow-red-400/50'
                            }`}
                        />
                        <span className="flex-1 truncate text-zinc-300">
                            {label}
                        </span>
                        <span
                            className={`text-xs font-medium ${pass ? 'text-emerald-400' : 'text-red-400'}`}
                        >
                            {pass ? 'PASS' : 'FAIL'}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DatabaseStep({
    dbConnected,
    dbConfig,
    onContinue,
    onBack,
}: {
    dbConnected: boolean;
    dbConfig?: {
        db_host: string;
        db_port: string;
        db_database: string;
        db_username: string;
    } | null;
    onContinue: () => void;
    onBack: () => void;
}) {
    const [form, setForm] = useState({
        db_host: dbConfig?.db_host || '127.0.0.1',
        db_port: dbConfig?.db_port || '3306',
        db_database: dbConfig?.db_database || '',
        db_username: dbConfig?.db_username || 'root',
        db_password: '',
    });
    const [testing, setTesting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{
        text: string;
        ok: boolean;
    } | null>(null);
    const [connected, setConnected] = useState(dbConnected);

    useEffect(() => {
        setConnected(dbConnected);
    }, [dbConnected]);

    const testConnection = async (e: FormEvent) => {
        e.preventDefault();
        setTesting(true);
        setMessage(null);
        try {
            const res = await fetch('/install/database/test', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            setMessage({ text: data.message, ok: data.success });
            setConnected(data.success);
        } catch {
            setMessage({ text: 'Request failed.', ok: false });
        }
        setTesting(false);
    };

    const saveAndContinue = async () => {
        setSaving(true);
        try {
            const res = await fetch('/install/database/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (data.success) {
                onContinue();
            } else {
                setMessage({ text: data.message || 'Save failed.', ok: false });
            }
        } catch {
            setMessage({ text: 'Save request failed.', ok: false });
        }
        setSaving(false);
    };

    return (
        <>
            <CardHeader className="pb-2">
                <CardTitle className="text-white">
                    Database Configuration
                </CardTitle>
                <CardDescription className="text-zinc-400">
                    {dbConnected
                        ? 'A database connection is already configured'
                        : 'Enter your MySQL database credentials'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {dbConnected && (
                    <div className="mb-5 flex items-center gap-3 rounded-lg bg-emerald-500/10 px-4 py-3 ring-1 ring-emerald-500/20">
                        <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                        <span className="flex-1 text-sm text-emerald-400">
                            Connected to{' '}
                            <strong>{dbConfig?.db_database}</strong> at{' '}
                            <strong>
                                {dbConfig?.db_host}:{dbConfig?.db_port}
                            </strong>
                        </span>
                        <Button
                            type="button"
                            onClick={onContinue}
                            className="bg-emerald-500 text-white hover:bg-emerald-400"
                        >
                            Skip &amp; Continue
                        </Button>
                    </div>
                )}
                <form onSubmit={testConnection} className="space-y-5">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2 space-y-2">
                            <Label htmlFor="db_host" className="text-zinc-300">
                                Host
                            </Label>
                            <Input
                                id="db_host"
                                value={form.db_host}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        db_host: e.target.value,
                                    })
                                }
                                className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                                placeholder="127.0.0.1"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="db_port" className="text-zinc-300">
                                Port
                            </Label>
                            <Input
                                id="db_port"
                                value={form.db_port}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        db_port: e.target.value,
                                    })
                                }
                                className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                                placeholder="3306"
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="db_database" className="text-zinc-300">
                            Database Name
                        </Label>
                        <Input
                            id="db_database"
                            value={form.db_database}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    db_database: e.target.value,
                                })
                            }
                            className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                            placeholder="dev_market"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="db_username" className="text-zinc-300">
                            Username
                        </Label>
                        <Input
                            id="db_username"
                            value={form.db_username}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    db_username: e.target.value,
                                })
                            }
                            className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                            placeholder="root"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="db_password" className="text-zinc-300">
                            Password
                        </Label>
                        <Input
                            id="db_password"
                            type="password"
                            value={form.db_password}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    db_password: e.target.value,
                                })
                            }
                            className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                            placeholder="••••••••"
                        />
                    </div>

                    {message && (
                        <div
                            className={`rounded-lg px-4 py-2.5 text-sm ${message.ok ? 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20' : 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20'}`}
                        >
                            {message.text}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onBack}
                            className="text-zinc-400 hover:bg-white/5 hover:text-white"
                        >
                            Back
                        </Button>
                        <div className="flex gap-3">
                            <Button
                                type="submit"
                                variant="outline"
                                disabled={testing}
                                className="border-white/10 bg-transparent text-zinc-300 hover:bg-white/5 hover:text-white"
                            >
                                {testing ? 'Testing...' : 'Test Connection'}
                            </Button>
                            <Button
                                type="button"
                                onClick={saveAndContinue}
                                disabled={!connected || saving}
                                className="bg-white text-black hover:bg-zinc-200 disabled:opacity-40"
                            >
                                {saving ? 'Saving...' : 'Save & Continue'}
                            </Button>
                        </div>
                    </div>
                </form>
            </CardContent>
        </>
    );
}

function AdminStep({
    onContinue,
    onBack,
}: {
    onContinue: () => void;
    onBack: () => void;
}) {
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/install/admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (data.success) {
                onContinue();
            } else {
                setError(data.message || 'Failed to create admin account.');
            }
        } catch {
            setError('Request failed.');
        }
        setLoading(false);
    };

    return (
        <>
            <CardHeader className="pb-2">
                <CardTitle className="text-white">
                    Super Admin Account
                </CardTitle>
                <CardDescription className="text-zinc-400">
                    Create the initial administrator account
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="admin_name" className="text-zinc-300">
                            Full Name
                        </Label>
                        <Input
                            id="admin_name"
                            value={form.name}
                            onChange={(e) =>
                                setForm({ ...form, name: e.target.value })
                            }
                            className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                            placeholder="John Doe"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="admin_email" className="text-zinc-300">
                            Email Address
                        </Label>
                        <Input
                            id="admin_email"
                            type="email"
                            value={form.email}
                            onChange={(e) =>
                                setForm({ ...form, email: e.target.value })
                            }
                            className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                            placeholder="admin@example.com"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label
                            htmlFor="admin_password"
                            className="text-zinc-300"
                        >
                            Password
                        </Label>
                        <Input
                            id="admin_password"
                            type="password"
                            value={form.password}
                            onChange={(e) =>
                                setForm({ ...form, password: e.target.value })
                            }
                            className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                            placeholder="Minimum 8 characters"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label
                            htmlFor="admin_password_confirmation"
                            className="text-zinc-300"
                        >
                            Confirm Password
                        </Label>
                        <Input
                            id="admin_password_confirmation"
                            type="password"
                            value={form.password_confirmation}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    password_confirmation: e.target.value,
                                })
                            }
                            className="border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600"
                            placeholder="Re-enter password"
                            required
                        />
                    </div>

                    {error && (
                        <div className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">
                            {error}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onBack}
                            className="text-zinc-400 hover:bg-white/5 hover:text-white"
                        >
                            Back
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-white text-black hover:bg-zinc-200 disabled:opacity-40"
                        >
                            {loading
                                ? 'Creating Account...'
                                : 'Create Admin & Continue'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </>
    );
}

function FinalizeStep({ onBack }: { onBack: () => void }) {
    const [completing, setCompleting] = useState(false);
    const [done, setDone] = useState(false);
    const [loginUrl, setLoginUrl] = useState('/login');
    const [error, setError] = useState<string | null>(null);

    const finalize = async () => {
        setCompleting(true);
        setError(null);
        try {
            const res = await fetch('/install/finalize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
            });
            const data = await res.json();
            if (data.success) {
                setDone(true);
                if (data.redirect) setLoginUrl(data.redirect);
            } else {
                setError(data.message || 'Finalization failed.');
            }
        } catch {
            setError('Request failed.');
        }
        setCompleting(false);
    };

    return (
        <>
            <CardHeader className="pb-2">
                <CardTitle className="text-white">
                    Finalize Installation
                </CardTitle>
                <CardDescription className="text-zinc-400">
                    Complete the setup and lock the installer
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {!done ? (
                    <>
                        <div className="space-y-3 rounded-lg bg-white/[0.02] p-4 ring-1 ring-white/[0.06]">
                            <h3 className="text-sm font-medium text-zinc-300">
                                The following actions will be performed:
                            </h3>
                            <ul className="space-y-2 text-sm text-zinc-400">
                                <li className="flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
                                    Generate application encryption key
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
                                    Set environment to production
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
                                    Create installation lock file
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
                                    Cache configuration for performance
                                </li>
                            </ul>
                        </div>

                        {error && (
                            <div className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">
                                {error}
                            </div>
                        )}

                        <div className="flex items-center justify-between pt-2">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={onBack}
                                className="text-zinc-400 hover:bg-white/5 hover:text-white"
                            >
                                Back
                            </Button>
                            <Button
                                onClick={finalize}
                                disabled={completing}
                                className="bg-emerald-500 text-white hover:bg-emerald-400 disabled:opacity-40"
                            >
                                {completing
                                    ? 'Finalizing...'
                                    : 'Complete Installation'}
                            </Button>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-5 py-6">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 ring-1 ring-emerald-500/25">
                            <svg
                                className="h-8 w-8 text-emerald-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>
                        <div className="space-y-1 text-center">
                            <h2 className="text-lg font-semibold text-white">
                                Installation Complete
                            </h2>
                            <p className="text-sm text-zinc-400">
                                Your marketplace is ready. You can now log in
                                with your admin credentials.
                            </p>
                        </div>
                        <a
                            href={loginUrl}
                            className="mt-2 inline-flex h-10 items-center justify-center rounded-md bg-white px-8 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
                        >
                            Go to Login
                        </a>
                    </div>
                )}
            </CardContent>
        </>
    );
}
