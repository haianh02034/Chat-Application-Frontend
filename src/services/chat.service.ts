import api from '@/lib/api'

export interface Conversation {
  id: number
  type: 'direct' | 'group'
  name?: string
  description?: string
  avatar_url?: string
  created_by: number
  is_active: boolean
  settings: any
  created_at: string
  updated_at: string
}

export interface Message {
  id: number
  conversation_id: number
  sender_id: number
  content: string
  message_type: 'text' | 'image' | 'video' | 'file'
  metadata?: any
  is_edited: boolean
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export const chatService = {
  // Conversations
  getConversations: async (params?: {
    page?: number
    limit?: number
    type?: string
  }): Promise<{ data: Conversation[]; total: number }> => {
    const response = await api.get('/chat/conversations', { params })
    return response.data
  },

  getConversation: async (id: number): Promise<Conversation> => {
    const response = await api.get(`/chat/conversations/${id}`)
    return response.data
  },

  createConversation: async (data: {
    type: 'direct' | 'group'
    name?: string
    description?: string
    member_ids: number[]
  }): Promise<Conversation> => {
    const response = await api.post('/chat/conversations', data)
    return response.data
  },

  updateConversation: async (
    id: number,
    data: Partial<Conversation>
  ): Promise<Conversation> => {
    const response = await api.put(`/chat/conversations/${id}`, data)
    return response.data
  },

  deleteConversation: async (id: number): Promise<void> => {
    await api.delete(`/chat/conversations/${id}`)
  },

  // Messages
  getMessages: async (
    conversationId: number,
    params?: {
      page?: number
      limit?: number
      before?: string
    }
  ): Promise<{ data: Message[]; total: number }> => {
    const response = await api.get(`/chat/conversations/${conversationId}/messages`, {
      params,
    })
    return response.data
  },

  sendMessage: async (
    conversationId: number,
    data: {
      content: string
      message_type?: 'text' | 'image' | 'video' | 'file'
      metadata?: any
    }
  ): Promise<Message> => {
    const response = await api.post(
      `/chat/conversations/${conversationId}/messages`,
      data
    )
    return response.data
  },

  editMessage: async (
    conversationId: number,
    messageId: number,
    content: string
  ): Promise<Message> => {
    const response = await api.patch(
      `/chat/conversations/${conversationId}/messages/${messageId}`,
      { content }
    )
    return response.data
  },

  deleteMessage: async (conversationId: number, messageId: number): Promise<void> => {
    await api.delete(`/chat/conversations/${conversationId}/messages/${messageId}`)
  },
}
