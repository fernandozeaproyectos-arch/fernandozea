import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { setResponseHeader } from '@tanstack/react-start/server';

export const getOwnAccount = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader('Cache-Control', 'private, no-store');
    const { data, error } = await context.supabase
      .from('academy_profiles')
      .select('full_name, preferred_name')
      .eq('user_id', context.userId)
      .single();
    if (error) return { profile: null };
    return { profile: data };
  });