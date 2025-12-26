import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies, headers } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dhlcceyaxzhkpbbfzdrn.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRobGNjZXlheHpoa3BiYmZ6ZHJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MzUwNzUsImV4cCI6MjA4MDQxMTA3NX0.0cLQo4shN6uKxtO56KLoDy5jGsqOr8K4cX77F2EtA1E'

/**
 * Creates a Supabase client for server-side use in API routes
 * This version reads the access token from Authorization header or cookies
 */
export function createClient() {
  const cookieStore = cookies()
  const headersList = headers()
  
  // Try to get token from Authorization header first
  const authHeader = headersList.get('authorization')
  const accessToken = authHeader?.replace('Bearer ', '') || 
                      cookieStore.get('sb-access-token')?.value || 
                      cookieStore.get('supabase.auth.token')?.value ||
                      cookieStore.get(`sb-${supabaseUrl.split('//')[1]?.split('.')[0]}-auth-token`)?.value

  // Create the Supabase client
  const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })

  // If we have an access token, set it in the client
  if (accessToken) {
    // Set the session using the access token
    supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: cookieStore.get('sb-refresh-token')?.value || cookieStore.get('supabase.auth.refresh_token')?.value || '',
    }).catch(() => {
      // If setSession fails, try setting the token directly in headers
      // This is a fallback for when the session format doesn't match
    })
  }

  return supabase
}

