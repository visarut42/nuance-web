"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ChatContextType {
    isChatOpen: boolean;
    activeUser: { id?: string; name: string; avatar: string; status?: string } | null;
    openChat: (user?: { id?: string; name: string; avatar: string; status?: string }) => void;
    closeChat: () => void;
    toggleChat: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [activeUser, setActiveUser] = useState<{ id?: string; name: string; avatar: string; status?: string } | null>(null);

    const openChat = (user?: { id?: string; name: string; avatar: string; status?: string } | null) => {
        setActiveUser(user || null);
        setIsChatOpen(true);
    };
    const closeChat = () => setIsChatOpen(false);
    const toggleChat = () => setIsChatOpen((prev) => !prev);

    return (
        <ChatContext.Provider value={{ isChatOpen, activeUser, openChat, closeChat, toggleChat }}>
            {children}
        </ChatContext.Provider>
    );
}

export function useChat() {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
}
