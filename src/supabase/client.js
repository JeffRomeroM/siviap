import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://uopngzvzoelhhimrrpei.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvcG5nenZ6b2VsaGhpbXJycGVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczODYzMjAsImV4cCI6MjA3Mjk2MjMyMH0.Y62cnp8vpeAO7q9ij-8sLC4DHXmnSW5YHHM1jRdSOo4'

export const supabase = createClient(supabaseUrl, supabaseKey)