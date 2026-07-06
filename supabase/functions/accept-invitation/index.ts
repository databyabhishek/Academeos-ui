import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  try {
    const { token, password } = await req.json();

    if (!token || !password) {
      return new Response(
        JSON.stringify({ error: 'Missing token or password' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Admin client (uses service role)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Validate invitation
    const { data: inv, error: invError } = await supabaseAdmin
      .from('invitations')
      .select('*')
      .eq('token', token)
      .eq('status', 'pending')
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (invError || !inv) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired invitation' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Create user in auth (auto-confirm email)
    const { data: user, error: userError } = await supabaseAdmin.auth.admin.createUser({
      email: inv.email,
      password: password,
      email_confirm: true,
      user_metadata: {
        role: inv.role,
        tenant_id: inv.tenant_id,
        invited_by: inv.invited_by,
      },
    });

    // Inside the Edge Function (after profile created)
await supabaseAdmin
  .from('notification_logs')
  .insert([{
    recipient_id: user.user.id,
    channel: 'in_app',
    type: 'invitation_accepted',
    subject: 'Welcome!',
    content: 'Your account has been activated. You can now log in.',
    status: 'sent',
    sent_at: new Date().toISOString(),
  }]);

    if (userError) {
      return new Response(
        JSON.stringify({ error: userError.message }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. Insert profile
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert([{
        id: user.user.id,
        tenant_id: inv.tenant_id,
        full_name: '',
        role: inv.role,
      }]);

    if (profileError) {
      // Rollback user creation
      await supabaseAdmin.auth.admin.deleteUser(user.user.id);
      return new Response(
        JSON.stringify({ error: 'Failed to create profile' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    

    // 4. Mark invitation as accepted
    await supabaseAdmin
      .from('invitations')
      .update({ status: 'accepted', updated_at: new Date().toISOString() })
      .eq('id', inv.id);

    // 5. Return success
    return new Response(
      JSON.stringify({ success: true, user: user.user }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});