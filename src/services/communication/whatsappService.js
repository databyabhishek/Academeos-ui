// WhatsApp providers: 'meta', 'twilio', 'gupshup'
let whatsappProvider = 'meta';

export const whatsappService = {
  setProvider: (provider) => { whatsappProvider = provider; },
  send: async (to, message) => {
    // Provider-specific logic
    switch (whatsappProvider) {
      case 'meta':
        // Meta WhatsApp Business API
        break;
      default:
        throw new Error('Unsupported WhatsApp provider');
    }
  },
};