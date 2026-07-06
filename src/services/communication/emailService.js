// Email providers: 'resend', 'sendgrid', 'smtp'
let emailProvider = 'resend'; // configurable via env

export const emailService = {
  setProvider: (provider) => { emailProvider = provider; },
  send: async (to, subject, html, from = null) => {
    // Use provider-specific logic
    switch (emailProvider) {
      case 'resend':
        // Use Resend API
        break;
      case 'sendgrid':
        // Use SendGrid
        break;
      case 'smtp':
        // Use SMTP
        break;
      default:
        throw new Error('Unsupported email provider');
    }
  },
};