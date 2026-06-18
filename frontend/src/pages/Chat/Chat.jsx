import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  FiSend, FiSearch, FiMoreVertical, FiPaperclip,
  FiSmile, FiUsers, FiMessageCircle, FiHash,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { projectAPI, chatAPI } from "../../services/api";
import { format } from "date-fns";
import "./style/Chat.css";

const POLL_INTERVAL = 5000; // refresh messages every 3 seconds

const Chat = () => {
  const { user } = useAuth();

  const [groupChats, setGroupChats]               = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages]                   = useState([]);
  const [newMessage, setNewMessage]               = useState("");
  const [searchTerm, setSearchTerm]               = useState("");
  const [loadingGroups, setLoadingGroups]         = useState(true);
  const [sending, setSending]                     = useState(false);

  const messagesEndRef   = useRef(null);
  const pollTimerRef     = useRef(null);
  const selectedConvRef  = useRef(null); // stable ref for polling callback

  // keep ref in sync
  useEffect(() => { selectedConvRef.current = selectedConversation; }, [selectedConversation]);

  // ── auto-scroll ────────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── load groups ────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await projectAPI.getAll();
        const chats = (res.data || []).map((p) => ({
          id: String(p._id),
          name: p.title,
          members: (p.members || []).map((m) => ({
            _id: String(m.userId?._id || ""),
            firstName: m.userId?.firstName || "",
            lastName:  m.userId?.lastName  || "",
            status:    m.status,
          })),
        }));
        setGroupChats(chats);
      } catch { console.error("Failed to load groups"); }
      finally { setLoadingGroups(false); }
    };
    fetchGroups();
  }, []);

  // ── fetch messages for current room ───────────────────────────────────────
  const fetchMessages = useCallback(async (roomId, scrollToBottom = false) => {
    if (!roomId) return;
    try {
      const res = await chatAPI.getGroupMessages(roomId);
      const fetched = res.data || [];
      setMessages((prev) => {
        // only update if something actually changed (avoids flicker)
        if (JSON.stringify(prev.map(m => m._id)) === JSON.stringify(fetched.map(m => m._id))) return prev;
        return fetched;
      });
      if (scrollToBottom) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch { /* silently ignore poll failures */ }
  }, []);

  // ── start / stop polling when conversation changes ─────────────────────────
  useEffect(() => {
    // clear previous timer
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    setMessages([]);

    if (!selectedConversation) return;

    // initial load
    fetchMessages(selectedConversation.id, true);

    // poll every 3 s
    pollTimerRef.current = setInterval(() => {
      fetchMessages(selectedConvRef.current?.id, false);
    }, POLL_INTERVAL);

    return () => clearInterval(pollTimerRef.current);
  }, [selectedConversation, fetchMessages]);

  // ── send ───────────────────────────────────────────────────────────────────
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || sending) return;

    const content = newMessage.trim();
    setNewMessage("");
    setSending(true);

    try {
      const res = await chatAPI.sendGroupMessage(selectedConversation.id, content);
      // immediately append our own message without waiting for the next poll
      setMessages((prev) => {
        if (prev.some((m) => m._id === res.data._id)) return prev;
        return [...prev, res.data];
      });
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch { console.error("Failed to send message"); }
    finally { setSending(false); }
  };

  // ── helpers ────────────────────────────────────────────────────────────────
  const isMine = (msg) => {
    const senderId = String(msg.sender?._id || msg.sender || "");
    return senderId === String(user?._id || "");
  };

  const senderName = (msg) =>
    msg.sender?.firstName ? `${msg.sender.firstName} ${msg.sender.lastName}` : "Unknown";

  const formatTime = (ts) => {
    if (!ts) return "";
    try { return format(new Date(ts), "HH:mm"); } catch { return ""; }
  };

  const filtered = groupChats.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div className="chat-page">

      {/* SIDEBAR */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>Messages</h2>
          <button className="new-chat-btn"><FiMessageCircle /></button>
        </div>

        <div className="chat-search">
          <FiSearch className="search-icon" />
          <input type="text" placeholder="Search conversations..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>

        <div className="conversations-list">
          {loadingGroups ? (
            <div className="no-convs-state">
              <div className="loading-spinner-sm" /><p>Loading...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="no-convs-state">
              <FiMessageCircle size={36} />
              <p>No conversations yet</p>
              <span>Join or create a project to start chatting</span>
            </div>
          ) : (
            <>
              <div className="conv-section-label"><FiHash size={12} /> Group Chats</div>
              {filtered.map((chat) => {
                const lastMsg = messages.length > 0 && selectedConversation?.id === chat.id
                  ? messages[messages.length - 1] : null;
                return (
                  <div key={chat.id}
                    className={`conversation-item ${selectedConversation?.id === chat.id ? "active" : ""}`}
                    onClick={() => setSelectedConversation(chat)}>
                    <div className="conversation-avatar group-avatar"><FiUsers size={20} /></div>
                    <div className="conversation-info">
                      <div className="conversation-header">
                        <h3>{chat.name}</h3>
                        {lastMsg && <span className="time">{formatTime(lastMsg.createdAt)}</span>}
                      </div>
                      <p className="last-message">
                        {lastMsg
                          ? lastMsg.content
                          : `${chat.members.length} member${chat.members.length !== 1 ? "s" : ""}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>

      {/* MAIN */}
      <div className="chat-main">
        {selectedConversation ? (
          <>
            <div className="chat-header">
              <div className="chat-header-info">
                <div className="chat-avatar"><FiUsers /></div>
                <div>
                  <h3>{selectedConversation.name}</h3>
                  <p>
                    {selectedConversation.members.length} member
                    {selectedConversation.members.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <button className="more-btn"><FiMoreVertical /></button>
            </div>

            <div className="group-members-bar">
              <FiUsers size={13} />
              <span>
                {selectedConversation.members
                  .filter((m) => m.firstName)
                  .map((m) => `${m.firstName} ${m.lastName}`)
                  .join(", ")}
              </span>
            </div>

            <div className="messages-container">
              {messages.length === 0 ? (
                <div className="empty-messages">
                  <FiMessageCircle size={36} />
                  <p>No messages yet — say hello! 👋</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg._id} className={`message ${isMine(msg) ? "sent" : "received"}`}>
                    {!isMine(msg) && (
                      <div className="message-avatar">
                        {(msg.sender?.firstName || "?").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="message-content">
                      {!isMine(msg) && <span className="sender-name">{senderName(msg)}</span>}
                      <p>{msg.content}</p>
                      <span className="message-time">{formatTime(msg.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form className="message-input-container" onSubmit={handleSendMessage}>
              <button type="button" className="attach-btn"><FiPaperclip /></button>
              <input type="text" placeholder="Type a message..."
                value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
              <button type="button" className="emoji-btn"><FiSmile /></button>
              <button type="submit" className="send-btn" disabled={!newMessage.trim() || sending}>
                <FiSend />
              </button>
            </form>
          </>
        ) : (
          <div className="no-conversation">
            <FiMessageCircle size={48} />
            <h3>Select a conversation</h3>
            <p>Choose a group from the sidebar to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;