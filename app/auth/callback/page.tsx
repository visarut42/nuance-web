'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export const dynamic = 'force-dynamic';

export default function AuthCallbackPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    useEffect(() => {
        const handleCallback = async () => {
            const error = searchParams.get('error');
            const errorDescription = searchParams.get('error_description');

            // Check for cancellation or other errors

            if (error) {
                // If the user cancelled or access was denied, redirect to home
                if (error === 'access_denied') {
                    // This is expected behavior when user clicks cancel
                    console.log('User cancelled auth');
                    router.push('/');
                    return;
                }

                console.error('Auth error:', error, errorDescription);
                // For other errors, maybe redirect to login with an error message? 
                // For now, let's redirect to home as a safe fallback or login.
                router.push('/');
                return;
            }

            // If no error, we assume Supabase client handles the hash fragment for session recovery.
            // But usually, standard OAuth flows with Supabase redirect with a `code` for server-side
            // or a hash for client-side. The Supabase client's `auth.onAuthStateChange` 
            // generally picks this up if the component is mounted.

            // However, with `signInWithOAuth` options `redirectTo`, Supabase appends parameters.
            // We just need to ensure the session is established.

            const { data: { session }, error: sessionError } = await supabase.auth.getSession();

            if (sessionError) {
                console.error('Session error:', sessionError);
                router.push('/login');
                return;
            }

            if (session) {
                router.push('/onboarding');
            } else {
                // Wait a bit for the auth state change to fire if it's hash-based
                // or just redirect to login if nothing happens.
                // Actually, explicit verify might be needed if using PKCE flow server-side, 
                // but here we are client-side.

                // If we are here, it might be that the hash hasn't been processed yet.
                // Let's rely on onAuthStateChange which might be global, 
                // or we can just redirect to profile/me and let the likely AuthGuard there handle it.
                router.push('/onboarding');
            }
        };

        handleCallback();
    }, [router, searchParams]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-charcoal text-white">
            <div className="flex flex-col items-center gap-4">
                <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <p className="text-sm text-gray-400">กำลังตรวจสอบข้อมูล...</p>
            </div>
        </div>
    );
}
