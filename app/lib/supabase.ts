import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dhlcceyaxzhkpbbfzdrn.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRobGNjZXlheHpoa3BiYmZ6ZHJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MzUwNzUsImV4cCI6MjA4MDQxMTA3NX0.0cLQo4shN6uKxtO56KLoDy5jGsqOr8K4cX77F2EtA1E'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
})

// Clear any existing session on initialization
if (typeof window !== 'undefined') {
  supabase.auth.signOut({ scope: 'local' }).catch(() => {})
}