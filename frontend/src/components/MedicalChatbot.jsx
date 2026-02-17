import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { api } from "../api/client";

const ITEMS_PER_PAGE = 10;

export default function MedicalChatbot({ isOpen, onClose, initialContext }) {
    const [activeContext, setActiveContext] = useState(initialContext); // Track current topic
    const [chatHistory, setChatHistory] = useState([]); // Current conversation
    const [archives, setArchives] = useState([]); // Past sessions

    const [chatInput, setChatInput] = useState("");
    const [chatLoading, setChatLoading] = useState(false);

    const [viewMode, setViewMode] = useState("chat"); // "chat" | "list" | "archive"
    const [selectedArchive, setSelectedArchive] = useState(null);
    const [historyPage, setHistoryPage] = useState(0);
    const [isListening, setIsListening] = useState(false);
    const [language, setLanguage] = useState("en-US");

    const chatEndRef = useRef(null);

    // Load Archives
    useEffect(() => {
        const saved = localStorage.getItem("medical_chat_archives");
        if (saved) {
            try {
                setArchives(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to load chat history", e);
            }
        }
    }, []);

    // Save Archives
    useEffect(() => {
        localStorage.setItem("medical_chat_archives", JSON.stringify(archives));
    }, [archives]);

    // Detect Context Switch
    useEffect(() => {
        if (isOpen && initialContext && initialContext !== activeContext) {
            // Archive previous chat if meaningful
            if (chatHistory.length > 1) {
                const session = {
                    id: Date.now(),
                    context: activeContext || "Unknown Symptoms",
                    date: new Date().toISOString(),
                    preview: chatHistory[1]?.content?.slice(0, 100) || "No preview",
                    messages: chatHistory
                };
                setArchives(prev => [session, ...prev]);
            }

            // Reset
            setChatHistory([]);
            setActiveContext(initialContext);
            setViewMode("chat");
        }
    }, [isOpen, initialContext, activeContext, chatHistory]);

    // Initialize Chat
    useEffect(() => {
        if (isOpen && viewMode === "chat") {
            scrollToBottom();
            if (chatHistory.length === 0 && activeContext) {
                const contextMsg = { role: "user", content: `I have these symptoms: ${activeContext}` };
                setChatHistory([contextMsg]);
                runChat([contextMsg]);
            }
        }
    }, [isOpen, chatHistory, activeContext, viewMode]);

    const scrollToBottom = () => {
        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    };

    const runChat = async (history) => {
        setChatLoading(true);
        try {
            const res = await api.post("/triage/chat", { messages: history });
            setChatHistory((prev) => [...prev, { role: "assistant", content: res.data.response }]);
        } catch (err) {
            setChatHistory((prev) => [...prev, { role: "assistant", content: "Error: Could not connect to AI assistant." }]);
        } finally {
            setChatLoading(false);
        }
    };

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Voice input is not supported in this browser. Please use Chrome.");
            return;
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.lang = language;
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setChatInput((prev) => prev ? `${prev} ${transcript}` : transcript);
        };

        recognition.start();
    };

    const handleSendChat = (e) => {
        e.preventDefault();
        if (!chatInput.trim()) return;

        const newMsg = { role: "user", content: chatInput };
        const newHistory = [...chatHistory, newMsg];

        setChatHistory(newHistory);
        setChatInput("");
        runChat(newHistory);
    };

    const deleteArchive = (id, e) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this conversation?")) {
            setArchives(prev => prev.filter(item => item.id !== id));
            if (selectedArchive?.id === id) {
                setSelectedArchive(null);
                setViewMode("list");
            }
        }
    };

    const clearAllHistory = () => {
        if (window.confirm("Are you sure you want to clear ALL history? This cannot be undone.")) {
            setArchives([]);
            setSelectedArchive(null);
            setViewMode("list");
        }
    };

    const formatMessage = (text) => {
        if (!text) return null;
        return text.split('\n').map((line, i) => (
            <div key={i} className="min-h-[20px]">
                {line.split(/(\*\*.*?\*\*)/g).map((part, j) =>
                    part.startsWith('**') && part.endsWith('**') ?
                        <strong key={j} className="text-amber-400 font-bold">{part.slice(2, -2)}</strong> :
                        part
                )}
            </div>
        ));
    };

    // Pagination Logic
    const totalPages = Math.ceil(archives.length / ITEMS_PER_PAGE);
    const paginatedArchives = archives.slice(historyPage * ITEMS_PER_PAGE, (historyPage + 1) * ITEMS_PER_PAGE);

    const nextPage = () => {
        if (historyPage < totalPages - 1) setHistoryPage(prev => prev + 1);
    };

    const prevPage = () => {
        if (historyPage > 0) setHistoryPage(prev => prev - 1);
    };

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 dark:bg-black/80 backdrop-blur-sm p-4 transition-colors duration-300">
            <div className="flex h-[85vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-black shadow-2xl animate-in fade-in zoom-in duration-200">

                {/* Sidebar (History) */}
                <div className={`flex flex-col border-r border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/50 transition-all duration-300 ${viewMode === "list" ? "w-full md:w-80" : "w-0 md:w-0 overflow-hidden"}`}>
                    <div className="p-4 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-slate-100/80 dark:bg-slate-900/80 sticky top-0 z-10 transition-colors">
                        <h3 className="font-bold text-slate-800 dark:text-slate-200">History</h3>
                        <div className="flex gap-2">
                            {archives.length > 0 && (
                                <button
                                    onClick={clearAllHistory}
                                    className="text-xs text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 px-2 py-1 rounded border border-red-500/30 hover:bg-red-500/10 transition-colors"
                                >
                                    Clear All
                                </button>
                            )}
                            <button onClick={() => setViewMode("chat")} className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white px-2">✕</button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {archives.length === 0 && <p className="text-center text-slate-500 text-sm mt-10">No past conversations</p>}
                        {paginatedArchives.map(session => (
                            <div key={session.id} className="relative group">
                                <button
                                    onClick={() => { setSelectedArchive(session); setViewMode("archive"); }}
                                    className="w-full text-left p-3 rounded-lg hover:bg-slate-200 dark:hover:bg-white/5 transition-colors pr-8 border border-transparent hover:border-slate-300 dark:hover:border-white/5"
                                >
                                    <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 truncate">{new Date(session.date).toLocaleDateString()}</div>
                                    <div className="text-xs text-slate-600 dark:text-slate-300 font-medium truncate mt-1">{session.context}</div>
                                    <div className="text-xs text-slate-500 truncate mt-1">{session.preview}</div>
                                </button>
                                <button
                                    onClick={(e) => deleteArchive(session.id, e)}
                                    className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-opacity hover:bg-slate-200 dark:hover:bg-white/5 rounded"
                                    title="Delete"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="p-3 border-t border-slate-200 dark:border-white/10 flex justify-between items-center bg-slate-100/80 dark:bg-slate-900/80 transition-colors">
                            <button
                                onClick={prevPage}
                                disabled={historyPage === 0}
                                className="px-3 py-1 text-xs font-semibold rounded bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-transparent enabled:hover:bg-slate-200 dark:enabled:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                Prev
                            </button>
                            <span className="text-xs text-slate-500">
                                {historyPage + 1} / {totalPages}
                            </span>
                            <button
                                onClick={nextPage}
                                disabled={historyPage >= totalPages - 1}
                                className="px-3 py-1 text-xs font-semibold rounded bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-transparent enabled:hover:bg-slate-200 dark:enabled:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-black transition-colors">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/50 p-6 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="h-4 w-4 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_#10b981]" />
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 transition-colors">
                                    {viewMode === "archive" ? "Past Consultation" : "AI Medical Assistant"}
                                </h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">
                                    {viewMode === "archive" ? new Date(selectedArchive?.date).toLocaleString() : "Powered by Llama 3 • Medical Triage Agent"}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            {viewMode === "chat" && (
                                <button
                                    onClick={() => setViewMode("list")}
                                    className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-white/10 text-sm font-semibold hover:bg-slate-300 dark:hover:bg-white/10 transition-colors"
                                >
                                    History
                                </button>
                            )}
                            {viewMode !== "chat" && (
                                <button
                                    onClick={() => setViewMode("chat")}
                                    className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-500 transition-colors shadow-lg"
                                >
                                    Back to Chat
                                </button>
                            )}
                            <button
                                onClick={onClose}
                                className="h-10 w-10 rounded-full bg-slate-200 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center text-lg ml-2"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50 dark:bg-black/50 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent transition-colors">
                        {(viewMode === "archive" ? selectedArchive?.messages || [] : chatHistory).map((msg, i) => (
                            <div
                                key={i}
                                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl px-6 py-4 text-base shadow-md leading-relaxed transition-colors ${msg.role === "user"
                                        ? "bg-amber-100 dark:bg-amber-500/10 text-slate-900 dark:text-amber-50 border border-amber-200 dark:border-amber-500/20 rounded-tr-sm"
                                        : "bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-tl-sm shadow-sm"
                                        }`}
                                >
                                    {msg.role === "user" ? msg.content : formatMessage(msg.content)}
                                </div>
                            </div>
                        ))}

                        {viewMode === "chat" && chatLoading && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl bg-white dark:bg-slate-800/50 px-6 py-4 text-base text-slate-500 dark:text-slate-400 animate-pulse border border-slate-200 dark:border-slate-700/50 rounded-tl-sm flex items-center gap-2 shadow-sm transition-colors">
                                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-0"></span>
                                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-300"></span>
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Input Area (Only in Chat Mode) */}
                    {viewMode === "chat" && (
                        <form onSubmit={handleSendChat} className="border-t border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/50 p-6 transition-colors">
                            <div className="flex gap-4 items-center">
                                <div className="flex flex-col gap-1">
                                    <select
                                        value={language}
                                        onChange={(e) => setLanguage(e.target.value)}
                                        className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-300 text-xs rounded border border-slate-300 dark:border-slate-700 px-2 py-1 focus:outline-none focus:border-amber-500 transition-colors"
                                    >
                                        <option value="en-US">English</option>
                                        <option value="te-IN">Telugu</option>
                                        <option value="ta-IN">Tamil</option>
                                    </select>
                                </div>

                                <button
                                    type="button"
                                    onClick={startListening}
                                    className={`p-3 rounded-full transition-all ${isListening ? 'bg-red-500/20 text-red-500 animate-pulse' : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-transparent hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm'}`}
                                    title="Voice Input"
                                >
                                    🎤
                                </button>

                                <input
                                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 px-6 py-4 text-base text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-sm"
                                    placeholder="Ask a follow-up question..."
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    disabled={chatLoading}
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    onClick={handleSendChat}
                                    disabled={chatLoading}
                                    className="rounded-xl bg-amber-500 dark:bg-amber-600 px-8 py-4 text-base font-bold text-white hover:bg-amber-600 dark:hover:bg-amber-500 disabled:opacity-50 transition-all shadow-lg shadow-amber-500/20 dark:shadow-amber-900/20"
                                >
                                    Send
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
}
