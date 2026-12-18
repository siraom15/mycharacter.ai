'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { safeNext } from '@/lib/auth/redirect'

/**
 * Sign in, then redirect from the server in the same response that sets the session cookie,
 * so the browser goes straight to the app in one step. Returns only when sign-in fails.
 */
export async function login(formData: FormData): Promise<{ errorCode?: string; errorMessage: string } | undefined> {
    const supabase = createClient()

    const { error } = await supabase.auth.signInWithPassword({
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
    })

    if (error) {
        return { errorCode: error.code, errorMessage: error.message }
    }
    redirect(safeNext(formData.get('next')?.toString()))
}
