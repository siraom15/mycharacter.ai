'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { safeNext } from '@/lib/auth/redirect'

export type SignupResult = { status: 'confirm_email' } | { status: 'error'; errorCode?: string; errorMessage: string }

/**
 * Create an account. With email confirmation off Supabase signs the person in at once, and we
 * redirect from the server in the same response; otherwise they're asked to check their email.
 */
export async function signup(formData: FormData): Promise<SignupResult | undefined> {
    const supabase = createClient()
    const origin = headers().get('origin') ?? ''

    const { data: result, error } = await supabase.auth.signUp({
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
        // The confirmation link (when email confirmation is on) comes back through /auth/callback.
        options: origin ? { emailRedirectTo: `${origin}/auth/callback` } : undefined,
    })

    if (error) {
        return { status: 'error', errorCode: error.code, errorMessage: error.message }
    }
    if (result.session) {
        // A new account always starts with the welcome flow.
        redirect(`/app/welcome?next=${encodeURIComponent(safeNext(formData.get('next')?.toString()))}`)
    }
    return { status: 'confirm_email' }
}
