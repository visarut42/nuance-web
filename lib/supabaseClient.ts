
import { createClient } from '@supabase/supabase-js'

// TODO: Replace these with your own values from your Supabase project settings
const supabaseUrl = 'https://pswsvvvgdknonnwddrsa.supabase.co'
const supabaseKey = 'sb_publishable_pH2nBM0nVHuKG7jYyzL3Uw_OxpeN8_U'

export const supabase = createClient(supabaseUrl, supabaseKey)
