import { createClient } from '@supabase/supabase-js'

// These are replaced with your real values from supabase.com → Project Settings → API
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn(
    '[news-quiz] Supabase env vars not set. ' +
    'Create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. ' +
    'Results will not be saved until this is configured.'
  )
}

export const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null

// Save a completed quiz result to Supabase.
// Returns { error } — null error means success.
export async function saveResult({ dominant, emotionCounts, seekCount, shareCount, avoidCount, discussCount, actCount, rawAnswers }) {
  if (!supabase) return { error: new Error('Supabase not configured') }

  const { error } = await supabase.from('quiz_results').insert({
    dominant_emotion: dominant,
    emotion_counts: emotionCounts,
    seek_count: seekCount,
    share_count: shareCount,
    avoid_count: avoidCount,
    discuss_count: discussCount,
    act_count: actCount,
    raw_answers: rawAnswers,
    completed_at: new Date().toISOString(),
    // Anonymised referrer so you can see which embed/page drove traffic
    referrer: typeof document !== 'undefined' ? document.referrer || null : null,
  })

  return { error }
}

// Fetch aggregate data for the admin dashboard.
export async function fetchAggregates() {
  if (!supabase) return { data: null, error: new Error('Supabase not configured') }

  const { data, error } = await supabase
    .from('quiz_results')
    .select('dominant_emotion, seek_count, share_count, avoid_count, discuss_count, act_count, completed_at')
    .order('completed_at', { ascending: false })

  return { data, error }
}
