'use server'

import { headers } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

export type SignupResult =
  | { status: 'signed_in' }
  | { status: 'confirm_email' }
  | { status: 'error'; errorMessage: string }

export async function signup(formData: FormData): Promise<SignupResult> {
    const supabase = createClient()
    const origin = headers().get('origin') ?? ''

    const data = {
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
    }

    const { data: result, error } = await supabase.auth.signUp({
        ...data,
        // The confirmation link (when email confirmation is on) comes back through /auth/callback.
        options: origin ? { emailRedirectTo: `${origin}/auth/callback` } : undefined,
    })

    if (error) {
        return { status: 'error', errorMessage: error.message }
    }
    // With email confirmation off, Supabase signs the new user in straight away.
    return result.session ? { status: 'signed_in' } : { status: 'confirm_email' }
}
