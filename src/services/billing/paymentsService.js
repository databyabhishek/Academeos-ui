import { supabase } from '../../lib/supabase';

export const paymentsService = {
  // ---------- Record a payment (manual or from provider) ----------
  recordPayment: async (tenantId, data) => {
    // data: { amount, currency, provider, provider_payment_id, invoice_id }
    // This would be triggered by a webhook from Stripe/Razorpay
    // For MVP, we'll simply update the invoice status
    if (data.invoice_id) {
      await supabase
        .from('invoices')
        .update({
          status: 'paid',
          payment_date: new Date().toISOString().split('T')[0],
          updated_at: new Date().toISOString(),
        })
        .eq('id', data.invoice_id)
        .eq('tenant_id', tenantId);
    }
    return { success: true };
  },

  // ---------- Get payment status (placeholder) ----------
  getPaymentStatus: async (tenantId, invoiceId) => {
    const { data, error } = await supabase
      .from('invoices')
      .select('status')
      .eq('id', invoiceId)
      .eq('tenant_id', tenantId)
      .single();
    if (error) throw error;
    return data;
  },
};