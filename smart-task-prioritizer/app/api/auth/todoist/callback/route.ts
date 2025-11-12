import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const error = searchParams.get('error')
  const state = searchParams.get('state')

  if (error) {
    return NextResponse.redirect(
      new URL(`/?error=${encodeURIComponent(error)}`, request.url)
    )
  }

  if (!code) {
    return NextResponse.redirect(
      new URL('/?error=no_code', request.url)
    )
  }

  const clientId = process.env.TODOIST_CLIENT_ID
  const clientSecret = process.env.TODOIST_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL('/?error=config_missing', request.url)
    )
  }

  try {
    // Exchange authorization code for access token
    const tokenResponse = await axios.post(
      'https://todoist.com/oauth/access_token',
      {
        client_id: clientId,
        client_secret: clientSecret,
        code: code,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    const { access_token } = tokenResponse.data

    if (!access_token) {
      return NextResponse.redirect(
        new URL('/?error=no_token', request.url)
      )
    }

    // Redirect to home page with token in URL
    // The client-side code will extract it and store in localStorage
    // In production, consider using httpOnly cookies for better security
    const redirectUrl = new URL('/', request.url)
    redirectUrl.searchParams.set('token', access_token)
    
    return NextResponse.redirect(redirectUrl)
  } catch (err) {
    console.error('OAuth error:', err)
    const errorMessage = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.redirect(
      new URL(`/?error=${encodeURIComponent(errorMessage)}`, request.url)
    )
  }
}

