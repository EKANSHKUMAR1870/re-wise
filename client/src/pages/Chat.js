import React, { useState, useEffect, useRef } from "react";
import api from "../services/api";

const Chat = () => {
  const [notes, setNotes] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedNoteId, setSelectedNoteId] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat]);

  const loadData = async () => {
    setLoading(true);
    const [notesData, chatsData] = await Promise.all([api.getNotes(), api.getChats()]);
    if (Array.isArray(notesData)) setNotes(notesData);
    if (Array.isArray(chatsData)) setChats(chatsData);
    setLoading(false);
  };

  const startNewChat = async () => {
    if (!selectedNoteId) return;
    const chat = await api.startChat(selectedNoteId);
    if (chat._id) {
      setChats([chat, ...chats]);
      setActiveChat(chat);
      setSelectedNoteId("");
    }
  };

  const openChat = async (chat) => {
    const fullChat = await api.getChat(chat._id);
    if (fullChat._id) setActiveChat(fullChat);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    const userMsg = message;
    setMessage("");
    setSending(true);

    // Optimistic update
    const newMessages = [
      ...activeChat.messages,
      { role: "user", content: userMsg, timestamp: new Date() },
    ];
    setActiveChat({ ...activeChat, messages: newMessages });

    try {
      const data = await api.sendMessage(activeChat._id, userMsg);
      if (data.messages) {
        setActiveChat({ ...activeChat, messages: data.messages });
      }
    } catch (err) {
      setActiveChat({
        ...activeChat,
        messages: [
          ...newMessages,
          { role: "assistant", content: "Sorry, something went wrong. Please try again." },
        ],
      });
    }
    setSending(false);
  };

  const deleteChat = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Delete this chat?")) return;
    await api.deleteChat(id);
    setChats(chats.filter((c) => c._id !== id));
    if (activeChat && activeChat._id === id) setActiveChat(null);
  };

  if (activeChat) {
    return (
      <div className="page chat-page">
        <div className="chat-layout">
          <div className="chat-sidebar">
            <button className="btn btn-outline btn-sm" onClick={() => setActiveChat(null)}>
              ← Chats
            </button>
            <div className="sidebar-chats">
              {chats.map((c) => (
                <div
                  key={c._id}
                  className={`sidebar-chat-item ${c._id === activeChat._id ? "active" : ""}`}
                  onClick={() => openChat(c)}
                >
                  <span className="chat-item-title">{c.note?.title || "Chat"}</span>
                  <button className="btn-icon" onClick={(e) => deleteChat(c._id, e)}>
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="chat-main">
            <div className="chat-messages">
              {activeChat.messages.map((msg, i) => (
                <div key={i} className={`chat-message ${msg.role}`}>
                  <div className="message-avatar">{msg.role === "user" ? "You" : "AI"}</div>
                  <div className="message-content">{msg.content}</div>
                </div>
              ))}
              {sending && (
                <div className="chat-message assistant">
                  <div className="message-avatar">AI</div>
                  <div className="message-content typing">Thinking...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <form className="chat-input" onSubmit={sendMessage}>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about your notes..."
                disabled={sending}
              />
              <button className="btn btn-primary" type="submit" disabled={!message.trim() || sending}>
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Chat with Notes</h1>
        <p>Start a conversation about your study notes</p>
      </div>

      <div className="chat-start">
        <div className="form-group">
          <label>Select a note to chat about</label>
          <select value={selectedNoteId} onChange={(e) => setSelectedNoteId(e.target.value)}>
            <option value="">Choose a note...</option>
            {notes.map((n) => (
              <option key={n._id} value={n._id}>
                {n.title}
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" onClick={startNewChat} disabled={!selectedNoteId}>
          Start Chat
        </button>
      </div>

      {chats.length > 0 && (
        <div className="chat-history">
          <h3>Previous Chats</h3>
          {chats.map((chat) => (
            <div key={chat._id} className="chat-history-card" onClick={() => openChat(chat)}>
              <h4>{chat.note?.title || "Chat"}</h4>
              <p>
                {chat.messages.length} messages | {new Date(chat.createdAt).toLocaleDateString()}
              </p>
              {chat.messages.length > 0 && (
                <p className="last-message">{chat.messages[chat.messages.length - 1].content.substring(0, 100)}...</p>
              )}
              <button className="btn-icon btn-danger-sm" onClick={(e) => deleteChat(chat._id, e)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Chat;
