import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getAuthUser } from '@/lib/auth/session'

/** Remembers, per user, that the welcome flow is done, so pages skip the database check. */
export const ONBOARDED_COOKIE = 'mc_onboarded'
const WELCOME = '/app/welcome'
const AFTER_SIGN_IN = '/app/my-story'
/** Pages anyone may open: a story (the API still hides private ones), all public stories, the gallery. */
const isPublicAppPath = (p: string) => p.startsWith('/app/story/') || p === '/app/all-story' || p === '/app/characters'

export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  // API routes verify the session themselves; checking here too would cost a second pass per call.
  if (pathname.startsWith('/api/')) return NextResponse.next()

  // Headers the app layout trusts are only ever set here, never taken from the browser.
  request.headers.delete('x-user-id')
  request.headers.delete('x-user-email')
  request.headers.set('x-pathname', pathname + search)

  let response = NextResponse.next({ request: { headers: request.headers } })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request: { headers: request.headers } })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  // Verified locally from the JWT (refreshing it first when it is about to expire).
  const user = await getAuthUser(supabase)

  // Keep refreshed session cookies on any redirect we return.
  const redirect = (to: URL) => {
    const r = NextResponse.redirect(to)
    response.cookies.getAll().forEach((c) => r.cookies.set(c))
    return r
  }

  // Signed in already: the login and signup pages send you on into the app.
  if (user && (pathname === '/auth/login' || pathname === '/auth/signup')) {
    const next = request.nextUrl.searchParams.get('next')
    const to = request.nextUrl.clone()
    to.pathname = next && next.startsWith('/') && !next.startsWith('//') ? next.split('?')[0] : AFTER_SIGN_IN
    to.search = next && next.includes('?') ? next.slice(next.indexOf('?')) : ''
    return redirect(to)
  }

  if (pathname.startsWith('/app')) {
    // Signed out on a public page: show it without the app's own shell.
    if (!user && isPublicAppPath(pathname)) {
      const forwarded = NextResponse.next({ request: { headers: request.headers } })
      response.cookies.getAll().forEach((c) => forwarded.cookies.set(c))
      return forwarded
    }
    // Signed out anywhere else: sign in, then come back to the page asked for.
    if (!user) {
      const login = request.nextUrl.clone()
      login.pathname = '/auth/login'
      login.search = `?next=${encodeURIComponent(pathname + search)}`
      return redirect(login)
    }

    // New accounts go through the welcome flow once.
    if (!pathname.startsWith(WELCOME) && request.cookies.get(ONBOARDED_COOKIE)?.value !== user.id) {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('onboarded_at')
        .eq('id', user.id)
        .maybeSingle()
      if (!error && !profile?.onboarded_at) {
        const welcome = request.nextUrl.clone()
        welcome.pathname = WELCOME
        welcome.search = `?next=${encodeURIComponent(pathname + search)}`
        return redirect(welcome)
      }
      // Onboarded (or the check failed: let the person in rather than loop). Skip the query from now on.
      if (!error) {
        response.cookies.set(ONBOARDED_COOKIE, user.id, {
          httpOnly: true,
          sameSite: 'lax',
          secure: request.nextUrl.protocol === 'https:',
          path: '/',
          maxAge: 60 * 60 * 24 * 365,
        })
      }
    }

    // Hand the verified user to the app layout so it needs no Supabase call of its own.
    request.headers.set('x-user-id', user.id)
    if (user.email) request.headers.set('x-user-email', user.email)
    const forwarded = NextResponse.next({ request: { headers: request.headers } })
    response.cookies.getAll().forEach((c) => forwarded.cookies.set(c))
    return forwarded
  }

  return response
}
