"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileSheet } from "@/components/layout/MobileSheet";
import { ToranBanner } from "@/components/home/ToranDecoration";
import { Button, WarliIllustration, InlineWarli, JaaliCorner } from "@/components/ui";
import { LanguageSelector, SUPPORTED_LANGUAGES, type SupportedLanguageCode } from "@/components/common/LanguageSelector";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/auth/AuthContext";
import { DisclaimerBanner } from "@/components/common/Disclaimer";
import { apiClient } from "@/lib/api";
import { downloadClientSetupPdf } from "@/lib/setupGuidePdf";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: string;
  timestamp: Date;
  citations?: any[];
}

const SUGGESTED_QUESTIONS: Record<string, string[]> = {
  en: [
    "Which Indian Standard applies to my product?",
    "What does IS 13252 cover?",
    "Is certification mandatory for LED bulbs?",
    "Which Quality Control Order applies to pressure cookers?",
    "How do I apply for BIS certification?",
    "Where can I find a testing laboratory?",
    "What does the ISI mark mean?",
    "How can I verify a product's BIS licence?",
  ],
  hi: [
    "मेरे उत्पाद के लिए कौन सा भारतीय मानक लागू होता है?",
    "IS 13252 में क्या शामिल है?",
    "क्या LED बल्ब के लिए प्रमाणन अनिवार्य है?",
    "प्रेशर कुकर के लिए कौन सा गुणवत्ता नियंत्रण आदेश लागू होता है?",
    "BIS प्रमाणन के लिए आवेदन कैसे करें?",
    "परीक्षण प्रयोगशाला कहाँ मिलेगी?",
    "ISI मार्क का क्या अर्थ है?",
    "उत्पाद के BIS लाइसेंस को कैसे सत्यापित करें?",
  ],
};

const getSuggestedQuestions = (lang: SupportedLanguageCode): string[] => {
  return SUGGESTED_QUESTIONS[lang] || SUGGESTED_QUESTIONS.en;
};

export default function AssistantPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [persona, setPersona] = useState<"msme" | "consumer" | "student">("msme");
  const { language, setLanguage, t } = useLanguage();
  const { user, guestId, quota, refreshQuota, openAuthModal } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [pdfGeneratingIds, setPdfGeneratingIds] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Generate session ID for PDF export
  const [sessionId] = useState(() => `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);

  // Helper function to generate and download setup guide PDF
  // Tries backend first, falls back to client-side generation
  const downloadSetupGuidePDF = useCallback(
    async (question: string, answerMarkdown: string, language: string, messageId: string) => {
      setPdfGeneratingIds((prev) => new Set(prev).add(messageId));
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

        const response = await fetch(`${apiBase}/api/export/setup-guide-pdf`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            answer_markdown: answerMarkdown,
            lang: language,
            session_id: sessionId,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "bis-mitra-curated-setup-guide.pdf";
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          return;
        }

        // Non-OK response - fall back to client-side
        console.warn("Backend PDF generation failed, falling back to client-side:", response.status);
      } catch (error) {
        // Network error, timeout, or abort - fall back to client-side
        console.warn("Backend PDF request failed, falling back to client-side:", error);
      }

      // Client-side fallback
      try {
        downloadClientSetupPdf(question, answerMarkdown, language);
      } catch (clientError) {
        console.error("Client-side PDF generation failed:", clientError);
        alert("Failed to generate PDF. Please try again.");
      } finally {
        setPdfGeneratingIds((prev) => {
          const next = new Set(prev);
          next.delete(messageId);
          return next;
        });
      }
    },
    [sessionId]
  );

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Read optional ?q= and ?lang= query parameters when arriving from HomePage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("q");
    const langParam = params.get("lang") as SupportedLanguageCode | null;
    if (langParam && SUPPORTED_LANGUAGES.some((l) => l.code === langParam)) {
      setLanguage(langParam);
    }
    if (qParam) {
      setInputValue(qParam);
      textareaRef.current?.focus();
    }
  }, []);

  const submitQuestion = useCallback(
    async (question: string) => {
      if (!question.trim() || isLoading || quota.remaining <= 0) return;

      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: question.trim(),
        language,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      setIsLoading(true);

      const apiLanguage = language as any;
      const assistantId = `${Date.now()}-assistant`;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          language,
          timestamp: new Date(),
          citations: [],
        },
      ]);

      try {
        let citations: any[] = [];
        for await (const chunk of apiClient.chatStream(
          {
            query: question.trim(),
            persona,
            language: apiLanguage,
          },
          {
            "x-user-id": user?.id || guestId,
            "x-user-registered": String(Boolean(user)),
          }
        )) {
          if (chunk.response) {
            setMessages((prev) =>
              prev.map((message) =>
                message.id === assistantId
                  ? { ...message, content: chunk.response }
                  : message
              )
            );
          }
          if (chunk.citations) {
            citations = chunk.citations;
            setMessages((prev) =>
              prev.map((message) =>
                message.id === assistantId
                  ? { ...message, citations }
                  : message
              )
            );
          }
        }
        refreshQuota();
      } catch (error) {
        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  content:
                    language === "en"
                      ? "I couldn't get a response from BIS Mitra. Please try again."
                      : "बीआईएस मित्र से उत्तर नहीं मिल सका। कृपया फिर से प्रयास करें।",
                  citations: [],
                }
              : message
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [guestId, isLoading, language, persona, refreshQuota, user?.id]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitQuestion(inputValue);
  };

  const handleSuggestionClick = (question: string) => {
    setInputValue(question);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !isLoading) {
      e.preventDefault();
      submitQuestion(inputValue);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Mango-leaf & Marigold Toran Banner */}
      <ToranBanner />

      {/* Header */}
      <Header
        onMenuClick={() => setIsSidebarOpen(true)}
        showMenuButton={true}
        language={language}
        onLanguageChange={setLanguage}
      />

      {/* Sidebar Drawer */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        persona={persona}
        onPersonaChange={setPersona}
        language={language}
        onLanguageChange={setLanguage}
      />

      {/* Mobile Sheet */}
      <MobileSheet
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        persona={persona}
        onPersonaChange={setPersona}
        language={language}
        onLanguageChange={setLanguage}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col w-full min-w-0">
        <div className="container-heritage flex-1 py-8 sm:py-10 md:py-12 flex flex-col items-center">
          {/* Centered Page Header */}
          <div className="w-full max-w-3xl mx-auto text-center mb-6 sm:mb-8 md:mb-10">
            <span className="section-label inline-block">AI Assistant • मानक सहायक</span>
            <h1 className="section-heading text-3xl sm:text-4xl md:text-5xl">
              Ask BIS-mitra
            </h1>
            <p className="section-description mx-auto mt-3 text-base sm:text-lg max-w-2xl">
              Ask questions about Indian Standards, BIS certification, Quality Control Orders, testing laboratories, and more.
              Answers include citations from official sources.
            </p>
          </div>

          {/* Centered & Framed Assistant Workspace */}
          <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col">
            <JaaliCorner position="all" size="sm" opacity={0.22} className="flex-1 flex flex-col">
              <div className="chat-container flex-1 flex flex-col min-h-[460px] bg-card/90 border-2 border-border shadow-card rounded-2xl overflow-hidden">
                {/* Conversation Area */}
                <div
                  className="chat-messages flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex flex-col gap-5"
                  role="log"
                  aria-live="polite"
                  aria-label="Chat messages"
                >
                  {messages.length === 0 && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-6 sm:py-10 px-2">
                      <div className="p-4 rounded-full bg-gold-pale/60 border border-gold-light mb-4">
                        <WarliIllustration
                          scene="question"
                          size="lg"
                          color="indigo"
                          className="mx-auto"
                        />
                      </div>
                      <h2 className="font-heading text-xl sm:text-2xl text-foreground mb-2">
                        {language === "en"
                          ? "How can I help you today?"
                          : "आज मैं आपकी कैसे मदद कर सकता हूँ?"}
                      </h2>
                      <p className="font-body text-sm sm:text-base text-text-secondary max-w-md mx-auto">
                        {language === "en"
                          ? "Ask about Indian Standards, certification schemes, QCOs, testing labs, or HUID hallmarking."
                          : "भारतीय मानक, प्रमाणन योजना, QCO, परीक्षण प्रयोगशाला, या HUID हॉलमार्किंग के बारे में पूछें।"}
                      </p>
                    </div>
                  )}

                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "chat-message",
                        message.role === "user"
                          ? "chat-message-user ml-auto"
                          : "chat-message-assistant mr-auto"
                      )}
                    >
                      <div
                        className={cn(
                          message.role === "user"
                            ? "chat-bubble-user"
                            : "chat-bubble-assistant text-text-primary"
                        )}
                      >
                        {message.role === "assistant" ? (
                          <>
                            <div className="prose prose-sm max-w-none text-text-primary prose-headings:font-heading prose-headings:text-foreground prose-headings:mt-3 prose-headings:mb-1.5 prose-p:my-1.5 prose-ul:my-1.5 prose-ol:my-1.5 prose-li:my-0.5 prose-strong:text-foreground prose-a:text-kumkum prose-a:underline prose-table:text-xs sm:prose-table:text-sm prose-th:bg-gold-pale/60 prose-th:px-2.5 prose-th:py-1.5 prose-td:px-2.5 prose-td:py-1.5 prose-td:border prose-th:border">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                  a: ({ ...props }) => (
                                    <a {...props} target="_blank" rel="noopener noreferrer" className="text-kumkum underline" />
                                  ),
                                  h1: ({ children }) => (
                                    <h1 className="font-heading text-lg font-bold text-foreground mt-4 mb-2">{children}</h1>
                                  ),
                                  h2: ({ children }) => (
                                    <h2 className="font-heading text-base font-bold text-foreground mt-4 mb-1.5">{children}</h2>
                                  ),
                                  h3: ({ children }) => (
                                    <h3 className="font-heading text-sm font-bold text-foreground mt-3 mb-1">{children}</h3>
                                  ),
                                  p: ({ children }) => (
                                    <p className="my-2 leading-relaxed">{children}</p>
                                  ),
                                  ul: ({ children }) => (
                                    <ul className="list-disc pl-5 my-2 space-y-1.5">{children}</ul>
                                  ),
                                  ol: ({ children }) => (
                                    <ol className="list-decimal pl-5 my-2 space-y-1.5">{children}</ol>
                                  ),
                                  li: ({ children }) => (
                                    <li className="leading-relaxed">{children}</li>
                                  ),
                                  strong: ({ children }) => (
                                    <strong className="font-semibold text-foreground">{children}</strong>
                                  ),
                                  table: ({ children, ...props }) => (
                                    <div className="overflow-x-auto my-3">
                                      <table className="w-full border-collapse text-xs sm:text-sm" {...props}>{children}</table>
                                    </div>
                                  ),
                                }}
                              >
                                {message.content}
                              </ReactMarkdown>
                            </div>
                            {/* Download Setup PDF Button */}
                            <div className="mt-3 flex justify-end">
                              <button
                                type="button"
                                onClick={() => {
                                  // Find the user question that preceded this assistant message
                                  const msgIndex = messages.findIndex(m => m.id === message.id);
                                  const userMsg = msgIndex > 0 ? messages[msgIndex - 1] : null;
                                  const question = userMsg?.role === "user" ? userMsg.content : "";
                                  downloadSetupGuidePDF(question, message.content, message.language, message.id);
                                }}
                                disabled={pdfGeneratingIds.has(message.id)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gold/50",
                                  pdfGeneratingIds.has(message.id)
                                    ? "text-text-muted bg-gold-pale/30 border border-gold/30 cursor-not-allowed"
                                    : "text-terracotta bg-gold-pale/60 border border-gold/40 hover:bg-gold-pale/80 hover:border-gold/60"
                                )}
                                aria-label={language === "en" ? "Download Setup Guide PDF" : "सेटअप गाइड PDF डाउनलोड करें"}
                                aria-busy={pdfGeneratingIds.has(message.id)}
                              >
                                {pdfGeneratingIds.has(message.id) ? (
                                  <>
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    <span>{language === "en" ? "Generating..." : "तैयार हो रहा है..."}</span>
                                  </>
                                ) : (
                                  <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    <span>{language === "en" ? "Download Setup PDF" : "सेटअप PDF डाउनलोड"}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </>
                        ) : (
                          <p className="whitespace-pre-wrap text-sm sm:text-base text-white">
                            {message.content}
                          </p>
                        )}
                        {message.citations && message.citations.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-border/60">
                            <p className="font-label text-xs font-semibold mb-2 text-terracotta">
                              Official Sources &amp; Citations:
                            </p>
                            <ul className="space-y-1.5" role="list">
                              {message.citations.map((citation, i) => (
                                <li
                                  key={i}
                                  className="font-body text-xs text-text-secondary flex flex-wrap items-center gap-1.5"
                                >
                                  <span className="badge-stamp badge-stamp-gazetted text-[10px] px-1.5 py-0.5">
                                    {citation.is_code}
                                  </span>
                                  <span>
                                    Clause {citation.clause} • p.{citation.page}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="chat-message chat-message-assistant animate-pulse">
                      <div className="chat-bubble-assistant">
                        <div className="flex gap-1.5 py-1">
                          <span
                            className="w-2 h-2 bg-gold rounded-full animate-bounce"
                            style={{ animationDelay: "0ms" }}
                          />
                          <span
                            className="w-2 h-2 bg-terracotta rounded-full animate-bounce"
                            style={{ animationDelay: "150ms" }}
                          />
                          <span
                            className="w-2 h-2 bg-navy rounded-full animate-bounce"
                            style={{ animationDelay: "300ms" }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Bahi-Khata Input Area */}
                <div className="p-4 sm:p-6 border-t border-border/70 bg-parchment/60">
                  {/* Suggested Questions */}
                  {messages.length === 0 && (
                    <div className="mb-4">
                      <p className="font-label text-xs font-semibold tracking-wider uppercase text-text-muted text-center mb-2.5">
                        {t("assistant.suggestedTitle")}
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {getSuggestedQuestions(language)
                          .slice(0, 4)
                          .map((q, i) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => handleSuggestionClick(q)}
                              className="chat-suggestion"
                              style={{ animationDelay: `${i * 50}ms` } as React.CSSProperties}
                            >
                              {q}
                            </button>
                          ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gold-pale text-foreground border border-gold/40">
                      {t("auth.questionsUsed", { used: quota.used, limit: quota.limit })}
                    </span>
                  </div>

                  {quota.remaining <= 0 && (
                    <div className="mb-3 p-4 rounded-xl bg-amber-50 border border-gold/60 text-foreground text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <p className="font-body">
                        {user ? t("auth.registeredLimitReached") : t("auth.guestLimitReached")}
                      </p>
                      {!user && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => openAuthModal("register")}
                            className="btn-primary px-3 py-1.5 text-xs font-semibold"
                          >
                            {t("auth.registerNow")}
                          </button>
                          <button
                            type="button"
                            onClick={() => openAuthModal("login")}
                            className="px-3 py-1.5 rounded-lg border border-border bg-parchment text-xs font-semibold hover:bg-gold-pale/50"
                          >
                            {t("auth.login")}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <form
                    onSubmit={handleSubmit}
                    className="bahi-khata-box p-3 sm:p-4 md:p-5 flex flex-col gap-3"
                  >
                    <div className="relative">
                      <textarea
                        ref={textareaRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={
                          language === "en"
                            ? "Ask about standards, certification, QCOs, labs..."
                            : "मानक, प्रमाणन, QCO, लैब के बारे में पूछें..."
                        }
                        disabled={isLoading}
                        rows={3}
                        className="bahi-khata-input resize-none"
                        aria-label={
                          language === "en" ? "Enter your question" : "अपना प्रश्न दर्ज करें"
                        }
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pl-8 sm:pl-10 pt-2 border-t border-gold/25">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label text-xs font-medium text-text-secondary">
                          {t("assistant.languageLabel")}
                        </span>
                        <LanguageSelector
                          value={language}
                          onChange={setLanguage}
                          variant="pills"
                          showEnglish={true}
                          disabled={isLoading}
                        />
                      </div>

                      <div className="flex items-center gap-2 ml-auto">
                        <Button
                          type="submit"
                          variant="primary"
                          size="lg"
                          disabled={isLoading || !inputValue.trim()}
                          className="min-w-[132px]"
                        >
                          {isLoading ? (
                            <>
                              <svg
                                className="animate-spin -ml-1 mr-2 h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                />
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                />
                              </svg>
                              {t("assistant.thinking")}
                            </>
                          ) : (
                            <>
                              <InlineWarli scene="search" size={18} color="white" />
                              <span>{t("assistant.ask")}</span>
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={isLoading}
                          onClick={() => {
                            setInputValue("");
                            textareaRef.current?.focus();
                          }}
                          aria-label={t("assistant.clear")}
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </Button>
                      </div>
                    </div>
                  </form>

                  <p className="font-body text-xs text-text-secondary text-center mt-3">
                    {language === "en"
                      ? 'Example: "Which standard applies to smart ceiling fans?" or "How to verify HUID hallmarking?"'
                      : 'उदाहरण: "स्मार्ट सीलिंग फैन के लिए कौन सा IS मानक लागू होता है?" या "हॉलमार्किंग HUID कैसे सत्यापित करें?"'}
                  </p>
                </div>
              </div>
            </JaaliCorner>

            {/* Centered Disclaimer */}
            <DisclaimerBanner
              variant="inline"
              className="mt-6 justify-center text-center mx-auto"
            />
          </div>
        </div>

        {/* Full-bleed Footer */}
        <Footer />
      </main>
    </div>
  );
}
