import { supabase } from '../lib/supabase';

export const superAdminService = {
  // --- Existing methods (getDashboardMetrics, getRecentActivity, etc.) ---
  // I'll keep them but enhance getDashboardMetrics and getRecentActivity.

  getDashboardMetrics: async () => {
    // Total Institutes
    const { count: totalInstitutes, error: err1 } = await supabase
      .from('institutes')
      .select('*', { count: 'exact', head: true });
    if (err1) throw err1;

    // Institute statuses
    const { data: institutes, error: err1b } = await supabase
      .from('institutes')
      .select('status, plan');
    if (err1b) throw err1b;

    const active = institutes.filter(i => i.status === 'active').length;
    const suspended = institutes.filter(i => i.status === 'suspended').length;
    const trial = institutes.filter(i => i.plan === 'trial').length;

    // Students
    const { count: totalStudents, error: err2 } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true });
    if (err2) throw err2;

    // Staff (all staff, not just teachers)
    const { count: totalStaff, error: err3 } = await supabase
      .from('staff')
      .select('*', { count: 'exact', head: true });
    if (err3) throw err3;

    // Parents
    const { count: totalParents, error: err4 } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'parent');
    if (err4) throw err4;

    // Total Users (all profiles)
    const { count: totalUsers, error: err5 } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });
    if (err5) throw err5;

    // Active Subscriptions (institutes with plan !== 'trial' and status = 'active')
    const activeSubscriptions = institutes.filter(i => i.plan !== 'trial' && i.status === 'active').length;

    // Monthly Revenue (placeholder – to be replaced with actual payments)
    const monthlyRevenue = 0;

    // Storage Usage (placeholder)
    const storageUsed = 0;

    // Platform Health (simplified – all green if no suspended institutes)
    const platformHealth = suspended === 0 ? 'Healthy' : 'Needs Attention';

    return {
      totalInstitutes,
      activeInstitutes: active,
      suspendedInstitutes: suspended,
      trialInstitutes: trial,
      totalStudents,
      totalStaff,
      totalParents,
      totalUsers,
      activeSubscriptions,
      monthlyRevenue,
      storageUsed,
      platformHealth,
    };
  },

  getRecentActivity: async (limit = 10) => {
    // We'll combine events from multiple tables:
    // - institutes (created, status changes)
    // - profiles (signups)
    // - feature_flags (updates – if we have a log table)
    // - invitations (sent)
    // For now, we'll simulate additional events or query existing tables.

    // 1. Institute creations and status changes (we only have created_at, but we can add status changes later)
    const { data: institutes, error: e1 } = await supabase
      .from('institutes')
      .select('id, name, created_at, status')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (e1) throw e1;

    // 2. User signups
    const { data: users, error: e2 } = await supabase
      .from('profiles')
      .select('id, full_name, created_at, role')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (e2) throw e2;

    // 3. Invitations sent (if table exists)
    let invitations = [];
    try {
      const { data: inv, error: e3 } = await supabase
        .from('invitations')
        .select('id, email, created_at, status')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (!e3) invitations = inv;
    } catch (e) { /* ignore if table doesn't exist */ }

    // 4. Feature flag changes (we don't have a log yet, so we'll skip or add dummy)

    // Combine and format
    const activity = [
      ...institutes.map(i => ({
        id: i.id,
        type: i.status === 'active' ? 'institute_created' : 'institute_suspended',
        title: i.status === 'active' 
          ? `Institute "${i.name}" created` 
          : `Institute "${i.name}" ${i.status}`,
        status: i.status,
        time: i.created_at,
      })),
      ...users.map(u => ({
        id: u.id,
        type: 'user_signed_up',
        title: `User "${u.full_name || 'Unknown'}" signed up`,
        role: u.role,
        time: u.created_at,
      })),
      ...invitations.map(inv => ({
        id: inv.id,
        type: 'user_invited',
        title: `Invitation sent to "${inv.email}"`,
        status: inv.status,
        time: inv.created_at,
      })),
    ];

    activity.sort((a, b) => new Date(b.time) - new Date(a.time));
    return activity.slice(0, limit);
  },

  // New method for Active Users trend (last 6 months)
  getActiveUsersTrend: async () => {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - i);
      const monthStr = d.toISOString().slice(0, 7);
      months.push(monthStr);
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('created_at');
    if (error) throw error;

    const counts = {};
    data.forEach(row => {
      const month = row.created_at.slice(0, 7);
      counts[month] = (counts[month] || 0) + 1;
    });

    return months.map(m => ({
      month: m,
      count: counts[m] || 0,
    }));
  },

  // Monthly Revenue trend (placeholder with dummy data)
  getRevenueTrend: async () => {
    // Simulate a trend – you can replace with actual data later
    const now = new Date();
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - i);
      const monthStr = d.toISOString().slice(0, 7);
      result.push({
        month: monthStr,
        revenue: Math.floor(Math.random() * 50000) + 10000, // dummy
      });
    }
    return result;
  },
};