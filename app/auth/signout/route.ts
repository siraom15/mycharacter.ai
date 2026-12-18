import { createClient } from '@/utils/supabase/server'
import { ONBOARDED_COOKIE } from '@/utils/supabase/middleware'
import { revalidatePath } from 'next/cache'
import { type NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
    const supabase = createClient()
    // signOut is a no-op without a session, so no separate check (and round trip) is needed.
    await supabase.auth.signOut()

    revalidatePath('/', 'layout')
    const response = NextResponse.redirect(new URL('/auth/login', req.url), { status: 303 })
    response.cookies.delete(ONBOARDED_COOKIE)
    return response
}
