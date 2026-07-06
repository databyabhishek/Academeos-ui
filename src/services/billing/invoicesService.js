import { supabase } from '../../lib/supabase';

export const invoicesService = {
  // ---------- Get invoices for a tenant ----------
  getInvoicesByTenant: async (tenantId, filters = {}) => {
    let query = supabase
      .from('invoices')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (filters.status) query = query.eq('status', filters.status);
    if (filters.fromDate) query = query.gte('created_at', filters.fromDate);
    if (filters.toDate) query = query.lte('created_at', filters.toDate);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  // ---------- Get a single invoice ----------
  getInvoice: async (id, tenantId) => {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Generate an invoice (placeholder – integrates with Stripe later) ----------
  generateInvoice: async (tenantId, data) => {
    // This will be replaced with actual invoice generation (e.g., via Stripe)
    const invoiceNumber = `INV-${Date.now()}`;
    const { data: invoice, error } = await supabase
      .from('invoices')
      .insert([{
        tenant_id: tenantId,
        invoice_number: invoiceNumber,
        amount: data.amount,
        currency: data.currency || 'INR',
        status: 'pending',
        due_date: data.due_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        description: data.description || 'Subscription payment',
        provider_invoice_id: data.provider_invoice_id || null,
      }])
      .select()
      .single();
    if (error) throw error;
    return invoice;
  },

  // ---------- Update invoice status ----------
  updateInvoiceStatus: async (id, status, tenantId) => {
    const { data, error } = await supabase
      .from('invoices')
      .update({
        status,
        payment_date: status === 'paid' ? new Date().toISOString().split('T')[0] : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ---------- Download invoice PDF (placeholder) ----------
  downloadInvoicePDF: async (id, tenantId) => {
    // In the future, generate PDF and return a signed URL
    const invoice = await invoicesService.getInvoice(id, tenantId);
    // Return a dummy URL or base64 for now
    return { url: `#`, invoice };
  },
};