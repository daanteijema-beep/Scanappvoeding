import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://yoljpvwhxtrvfglpquqb.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlvbGpwdndoeHRydmZnbHBxdXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNzMxODIsImV4cCI6MjA5NTc0OTE4Mn0.tId3SXuqjJV4msRITArzHpEPNc9h3djhXT8mV60YC1Y';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
