import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./chatbot.css";
import robotLogo from "./robot-logo.png";

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load messages from localStorage on mount and clear localStorage
  useEffect(() => {
    const savedMessages = JSON.parse(localStorage.getItem("chatMessages")) || [];
    setMessages(savedMessages);
    // Clear localStorage on page load to ensure reset on refresh
    localStorage.removeItem("chatMessages");
  }, []);

  // Save messages to localStorage when they change
  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

  // Ensure chatbot is closed on mount
  useEffect(() => {
    setIsOpen(false);
  }, []);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    const userMessage = { type: "user", content: question, timestamp: new Date().toLocaleTimeString() };
    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        throw new Error(`Server responded with status ${res.status}`);
      }

      const data = await res.json();
      if (data.response) {
        const aiMessage = {
          type: "ai",
          content: data.response,
          timestamp: new Date().toLocaleTimeString(),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        setError("No response received from the server.");
      }
    } catch (error) {
      setError("Failed to connect to the chatbot. Please try again later.");
      console.error("Chatbot error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setQuestion("");
    setError("");
    // Do not clear messages to preserve chat history until page refresh
  };

  return (
    <div className="chatbot-container">
      {!isOpen && (
        // <button
        //   className="chatbot-toggle"
        //   onClick={() => setIsOpen(true)}
        //   aria-label="Open chatbot"
        // >
        //   💬
        // </button>
        <button
          className="chatbot-toggle"
          onClick={() => setIsOpen(true)}
          aria-label="Open chatbot"
        >
          <img
            src={robotLogo}
            alt="Open chatbot"
            className="chatbot-toggle__icon"
          />
        </button>
      )}
      {isOpen && (
        <div className="chatbot-popup">
          <div className="chatbot-header">
            <h3 className="chatbot-title">Resume AI Assistant</h3>
            <button
              className="chatbot-close"
              onClick={handleClose}
              aria-label="Close chatbot"
            >
              ✕
            </button>
          </div>
          <div className="chatbot-messages">
            {messages.length === 0 && (
              <p className="chatbot-welcome">
                Welcome! Ask me anything about resume building or job applications.
              </p>
            )}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`chatbot-message ${msg.type === "user" ? "user-message" : "ai-message"}`}
              >
                <div className="message-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                  <span className="message-timestamp">{msg.timestamp}</span>
                </div>
              </div>
            ))}
            {loading && (
              <div className="chatbot-message ai-message">
                <div className="message-content">
                  <p className="typing-indicator">...</p>
                </div>
              </div>
            )}
            {error && <p className="chatbot-error">{error}</p>}
            <div ref={messagesEndRef} />
          </div>
          <form className="chatbot-input-form" onSubmit={handleAsk}>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about your resume..."
              className="chatbot-input"
              disabled={loading}
              aria-label="Enter your question"
            />
            <button
              type="submit"
              className="chatbot-send-button"
              disabled={loading || !question.trim()}
              aria-label="Send message"
            >
              {loading ? "..." : "➤"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Chatbot;