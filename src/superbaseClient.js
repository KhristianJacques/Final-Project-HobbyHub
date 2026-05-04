import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://bybtsjamwdncysolnlru.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_gEIPLrFOzdJNDh5IMirGQw_bn5e4ii2'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
