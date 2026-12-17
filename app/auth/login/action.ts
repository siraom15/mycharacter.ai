'use server'

import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData): Promise<{ errorMessage: string | null }> {
    const supabase = createClient()

    const data = {
        email: String(formData.get('email') ?? '').trim(),
        password: String(formData.get('password') ?? ''),
    }

    const { error } = await supabase.auth.signInWithPassword(data)

    if (error) {
        return { errorMessage: error.message }
    }
    return { errorMessage: null }
}
