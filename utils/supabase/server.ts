import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/** A Supabase client for Server Components, Route Handlers and Server Actions, acting as the signed-in user. */
export function createClient() {
    const cookieStore = cookies()

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll()
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
                    } catch {
                        // Called from a Server Component, where cookies are read-only. Route handlers,
                        // server actions and the middleware refresh the session instead.
                    }
                },
            },
        }
    )
}
