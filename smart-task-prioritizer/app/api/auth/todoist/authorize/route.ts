import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const clientId = process.env.TODOIST_CLIENT_ID
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  
  if (!clientId) {
    return NextResponse.json(
      { error: 'Todoist client ID not configured' },
      { status: 500 }
    )
  }

  // Todoist OAuth authorization URL
  const redirectUri = `${baseUrl}/api/auth/todoist/callback`
  const scope = 'task:read'
  const state = Math.random().toString(36).substring(7) // Simple state for CSRF protection
  
  const authUrl = `https://todoist.com/oauth/authorize?client_id=${clientId}&scope=${scope}&state=${state}`
  
  // Redirect to Todoist OAuth
  return NextResponse.redirect(authUrl)
}

