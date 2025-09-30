import { create } from 'zustand'
import { Conversation, Message, chatService } from '@/services/chat.service'
import { websocketService } from '@/services/websocket.service'
import toast from 'react-hot-toast'

interface ChatState {
  conversations: Conversation[]
  currentConversation: Conversation | null
  messages: Message[]
  isLoading: boolean

  // Actions
  loadConversations: () => Promise<void>
  loadMessages: (conversationId: number) => Promise<void>
  sendMessage: (conversationId: number, content: string) => Promise<void>
  setCurrentConversation: (conversation: Conversation | null) => void
  createConversation: (data: any) => Promise<Conversation>

  // WebSocket handlers
  handleNewMessage: (message: Message) => void
  handleMessageEdit: (message: Message) => void
  handleMessageDelete: (messageId: number) => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  isLoading: false,

  loadConversations: async () => {
    set({ isLoading: true })
    try {
      const { data } = await chatService.getConversations()
      set({ conversations: data, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      toast.error('Failed to load conversations')
    }
  },

  loadMessages: async (conversationId: number) => {
    set({ isLoading: true })
    try {
      const { data } = await chatService.getMessages(conversationId)
      set({ messages: data, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      toast.error('Failed to load messages')
    }
  },

  sendMessage: async (conversationId: number, content: string) => {
    try {
      const message = await chatService.sendMessage(conversationId, {
        content,
        message_type: 'text',
      })

      set((state) => ({
        messages: [...state.messages, message],
      }))
    } catch (error) {
      toast.error('Failed to send message')
    }
  },

  setCurrentConversation: (conversation: Conversation | null) => {
    set({ currentConversation: conversation })

    if (conversation) {
      get().loadMessages(conversation.id)
    } else {
      set({ messages: [] })
    }
  },

  createConversation: async (data: any) => {
    try {
      const conversation = await chatService.createConversation(data)
      set((state) => ({
        conversations: [conversation, ...state.conversations],
      }))
      return conversation
    } catch (error) {
      toast.error('Failed to create conversation')
      throw error
    }
  },

  // WebSocket handlers
  handleNewMessage: (message: Message) => {
    const { currentConversation, messages } = get()

    if (currentConversation?.id === message.conversation_id) {
      set({ messages: [...messages, message] })
    }

    // Update conversation list
    // TODO: Move conversation to top and update last message
  },

  handleMessageEdit: (message: Message) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === message.id ? message : m
      ),
    }))
  },

  handleMessageDelete: (messageId: number) => {
    set((state) => ({
      messages: state.messages.filter((m) => m.id !== messageId),
    }))
  },
}))

// Setup WebSocket listeners
websocketService.on('message:new', (data) => {
  useChatStore.getState().handleNewMessage(data)
})

websocketService.on('message:edit', (data) => {
  useChatStore.getState().handleMessageEdit(data)
})

websocketService.on('message:delete', (data) => {
  useChatStore.getState().handleMessageDelete(data.messageId)
})
