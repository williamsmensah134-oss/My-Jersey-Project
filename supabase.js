// Connect Pathy Jersey Hub to Supabase

const SUPABASE_URL = "https://rgttlwtixwcknztizlnz.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_8CAtug0V0yjhgP8_m_g3IQ_STh0Tr6P";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);