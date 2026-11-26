import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
interface NotFound {
    countdown?: number;
}
const DASHBOARD_URL = '/';

export default function NotFoundPage({ countdown = 10 }: NotFound) {

    const [secondsLeft, setSecondsLeft] = useState(countdown);
    const [redirecting, setRedirecting] = useState(false);

    useEffect(() => {
        if (countdown <= 0) return;

        const interval = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setRedirecting(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [countdown]);

    // Perform the actual redirect once the countdown hits zero. Using a
    // full-page navigation keeps this working even when the 404 is
    // rendered outside an Inertia app context (e.g. SSR-only shell).
    useEffect(() => {
        if (redirecting) {
            window.location.href = DASHBOARD_URL;
        }
    }, [redirecting]);
    return (
        <div>
            <Head title="404 — Page not found" />

            <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
                <div className="w-full max-w-md text-center">
                    <p className="text-8xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
                        302
                    </p>
                    <h1 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-white">
                        System is Already Setup
                    </h1>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        This page indicating Web Installer Setup is Done, Please
                        Proceeds to Admin Dashboard{' '}
                        {countdown > 0 ? (
                            <span className="font-medium tabular-nums">
                                in {secondsLeft}s
                            </span>
                        ) : (
                            'shortly'
                        )}
                        .
                    </p>

                    <div className="mt-8 flex flex-col items-center gap-3">
                        <Link
                            href={DASHBOARD_URL}
                            className="inline-flex w-full max-w-xs items-center justify-center rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        >
                            Go to Dashboard
                        </Link>
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="text-sm text-gray-500 underline-offset-4 hover:underline dark:text-gray-400"
                        >
                            Go back
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}