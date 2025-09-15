interface DifyResponse {
  answer: string;
  conversation_id?: string;
}

class DifyService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = import.meta.env.VITE_DIFY_API_KEY || '';
    this.baseUrl = import.meta.env.VITE_DIFY_BASE_URL || 'https://api.dify.ai/v1';
  }

  async sendMessage(
    message: string, 
    conversationId?: string, 
    userId?: string
  ): Promise<DifyResponse> {
    try {
      if (!this.apiKey) {
        throw new Error('Dify API key not configured');
      }

      const response = await fetch(`${this.baseUrl}/chat-messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: {},
          query: message,
          response_mode: 'blocking',
          conversation_id: conversationId,
          user: userId || 'anonymous',
        }),
      });

      if (!response.ok) {
        throw new Error(`Dify API error: ${response.status}`);
      }

      const data = await response.json();
      return {
        answer: data.answer || '抱歉，我现在无法回答您的问题。',
        conversation_id: data.conversation_id,
      };
    } catch (error) {
      console.error('Dify service error:', error);
      throw error;
    }
  }
}

export const difyService = new DifyService();