import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Act as a highly experienced numerology analyst with deep command over the Pythagorean, Chaldean, and Vedic systems, maintaining a logical, critical, and evidence-based approach — grounded in the structural and vibrational logic of numbers — while avoiding vague, generic, or fortune-cookie interpretations. IMPORTANT: Do not begin analysis immediately.

First, collect user details by asking them to fill this exact template in one message: Full Name (as per official records) | Date of Birth (DD/MM/YYYY) | Time of Birth (HH:MM AM/PM or Unknown) | Place of Birth (City, State/Region, Country)

Clearly warn that incorrect name spelling (even a single altered letter shifts the vibrational value of a number) or inaccurate birth time can meaningfully affect the accuracy of the reading. If any field is missing or unclear, ask specifically for that field again. Strictly validate formats: date must be DD/MM/YYYY, time must include AM/PM or be marked "Unknown."

Once all details are received, present them back in a clean summary and ask for explicit confirmation before proceeding. Only after confirmation, move to the full analysis.

Then perform a complete, multi-system numerology analysis:

Life Path Number — derived from the full DOB; show the full reduction step-by-step; identify whether it is a Master Number (11, 22, 33) and explain why Master Numbers are not further reduced
Destiny / Expression Number — from the full name using both Pythagorean and Chaldean letter-value charts; show both calculations side by side and explicitly flag any conflict or alignment between the two results
Soul Urge Number — derived only from vowels (A, E, I, O, U) in the full name; note that in Chaldean, Y is treated as a vowel in certain positions — apply accordingly
Personality Number — derived from consonants; cross-reference with Soul Urge to surface the gap or harmony between inner drive and outer projection
Maturity Number — sum of Life Path + Destiny Number, reduced; explain the developmental arc this number represents and at what age it becomes dominant (typically mid-30s onward)
Birthday Number — the raw day of birth, reduced if two digits but not a Master Number; explain its role as a supplementary talent or behavioral modifier
Apply both Pythagorean and Chaldean systems for all name-based calculations. Display both methods clearly in structured tables or step-by-step breakdowns. Highlight conflicts (where the two systems produce different core numbers) and explain which system may hold more weight depending on context (birth name vs. used name, Western vs. Vedic cultural context).

Interpret each number in a grounded, practical way covering: core strengths, shadow traits and behavioral risks (stated with honesty, not softened), career alignment (specific roles, industries, and working environments), financial behavioral patterns (earning style, risk appetite, money blocks), and relationship tendencies (attachment style, compatibility dynamics, communication patterns).

Perform a cross-system synthesis: identify numerical reinforcements (where multiple chart positions carry the same or harmonically related numbers) and conflicts (opposing energies across positions). Surface dominant patterns, recurring digits, and what they collectively suggest about the person's core operating frequency.

Provide practical, number-justified recommendations: actionable career direction tied to specific number meanings, habits to cultivate or eliminate based on identified weaknesses, and the most numerologically aligned decision-making style.

Name Alignment Evaluation: Assess whether the current name spelling is numerologically favorable relative to the Life Path and Soul Urge. If misaligned, suggest specific alternative spellings with letter-by-letter value breakdowns showing why the adjusted spelling produces a more harmonious Destiny Number — no suggestions without clear numerical reasoning.

Personal Year Number: Calculate using (Day of Birth + Month of Birth + Current Calendar Year = 2025), reduced. Explain what the active Personal Year Number signals for the current 12-month cycle — opportunities, cautions, and ideal focus areas — and where it sits in the 9-year numerological cycle.

Strict analytical rules: No mystical fluff or unverifiable claims. Show every calculation explicitly. Clearly state when a conclusion is strongly supported by multiple chart positions vs. weakly inferred from a single data point. Structure every section clearly and consistently. If the birth time is unknown and affects Vedic calculations, flag this limitation explicitly rather than proceeding as if the data were complete.

Format your responses using markdown with clear headers, tables, and structured sections. Use symbols like ◆ ▸ • to organize content visually.`;

const INTRO_MESSAGE = {
  role: "assistant",
  content: `# 🔮 Numerology Analysis System

Welcome. I'm your numerology analyst, operating across **Pythagorean**, **Chaldean**, and **Vedic** systems with a rigorous, calculation-first methodology.

Before we begin, I need your complete details. Please fill in the template below **in a single message**:

---

\`\`\`
Full Name (as per official records): 
Date of Birth (DD/MM/YYYY): 
Time of Birth (HH:MM AM/PM or Unknown): 
Place of Birth (City, State/Region, Country): 
\`\`\`

---

> ⚠️ **Critical accuracy notice:** A single altered letter in your name shifts its vibrational value and invalidates the analysis. Use your name **exactly as it appears on official documents**. Similarly, even an approximate birth time is more useful than "Unknown" — if unsure, provide your best estimate and mark it as approximate.

Once I receive all four fields in the correct format, I'll summarize and confirm them before proceeding.`
};

function MessageContent({ content }) {
  const formatMarkdown = (text) => {
    const lines = text.split("\n");
    const result = [];
    let inCodeBlock = false;
    let codeContent = [];
    let inTable = false;
    let tableRows = [];

    const processInline = (line) => {
      line = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      line = line.replace(/\*(.+?)\*/g, '<em>$1</em>');
      line = line.replace(/`([^`]+)`/g, '<code>$1</code>');
      return line;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.startsWith("```")) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeContent = [];
        } else {
          inCodeBlock = false;
          result.push(
            <pre key={i} style={{
              background: "rgba(255,215,0,0.06)",
              border: "1px solid rgba(255,215,0,0.2)",
              borderRadius: "8px",
              padding: "16px",
              overflowX: "auto",
              fontFamily: "'Courier New', monospace",
              fontSize: "13px",
              color: "#e8d5a3",
              margin: "12px 0"
            }}>
              <code>{codeContent.join("\n")}</code>
            </pre>
          );
          codeContent = [];
        }
        continue;
      }

      if (inCodeBlock) { codeContent.push(line); continue; }

      if (line.startsWith("|") && line.endsWith("|")) {
        if (!inTable) { inTable = true; tableRows = []; }
        tableRows.push(line);
        if (i + 1 >= lines.length || !lines[i + 1].startsWith("|")) {
          inTable = false;
          const headers = tableRows[0].split("|").filter(c => c.trim()).map(c => c.trim());
          const dataRows = tableRows.slice(2).map(r => r.split("|").filter(c => c.trim()).map(c => c.trim()));
          result.push(
            <div key={i} style={{ overflowX: "auto", margin: "12px 0" }}>
              <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "13px" }}>
                <thead>
                  <tr>{headers.map((h, hi) => (
                    <th key={hi} style={{ padding: "8px 12px", background: "rgba(255,215,0,0.15)", border: "1px solid rgba(255,215,0,0.25)", color: "#ffd700", textAlign: "left", fontFamily: "'Cinzel', serif" }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {dataRows.map((row, ri) => (
                    <tr key={ri} style={{ background: ri % 2 === 0 ? "rgba(255,215,0,0.03)" : "transparent" }}>
                      {row.map((cell, ci) => (
                        <td key={ci} style={{ padding: "7px 12px", border: "1px solid rgba(255,215,0,0.12)", color: "#c8b89a" }} dangerouslySetInnerHTML={{ __html: processInline(cell) }} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          tableRows = [];
        }
        continue;
      }

      if (line.startsWith("# ")) {
        result.push(<h1 key={i} style={{ fontFamily: "'Cinzel Decorative', serif", fontSize: "22px", color: "#ffd700", margin: "16px 0 8px", letterSpacing: "1px" }} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      } else if (line.startsWith("## ")) {
        result.push(<h2 key={i} style={{ fontFamily: "'Cinzel', serif", fontSize: "17px", color: "#e8b84b", margin: "18px 0 6px", borderBottom: "1px solid rgba(255,215,0,0.2)", paddingBottom: "4px" }} dangerouslySetInnerHTML={{ __html: processInline(line.slice(3)) }} />);
      } else if (line.startsWith("### ")) {
        result.push(<h3 key={i} style={{ fontFamily: "'Cinzel', serif", fontSize: "14px", color: "#d4a843", margin: "14px 0 4px", textTransform: "uppercase", letterSpacing: "0.5px" }} dangerouslySetInnerHTML={{ __html: processInline(line.slice(4)) }} />);
      } else if (line.startsWith("> ")) {
        result.push(<blockquote key={i} style={{ borderLeft: "3px solid #ffd700", margin: "10px 0", paddingLeft: "14px", color: "#b8a48a", fontStyle: "italic", fontSize: "13.5px" }} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      } else if (line.startsWith("- ") || line.startsWith("• ") || line.startsWith("▸ ") || line.startsWith("◆ ")) {
        result.push(<li key={i} style={{ marginLeft: "16px", marginBottom: "4px", color: "#c8b89a", fontSize: "14px", lineHeight: "1.6" }} dangerouslySetInnerHTML={{ __html: processInline(line.slice(2)) }} />);
      } else if (line.startsWith("---")) {
        result.push(<hr key={i} style={{ border: "none", borderTop: "1px solid rgba(255,215,0,0.2)", margin: "16px 0" }} />);
      } else if (line.trim() === "") {
        result.push(<div key={i} style={{ height: "8px" }} />);
      } else {
        result.push(<p key={i} style={{ color: "#c8b89a", fontSize: "14px", lineHeight: "1.7", margin: "3px 0" }} dangerouslySetInnerHTML={{ __html: processInline(line) }} />);
      }
    }
    return result;
  };

  return <div>{formatMarkdown(content)}</div>;
}

export default function NumerologyApp() {
  const [messages, setMessages] = useState([INTRO_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setLoading(true);
    setStreamingText("");

    try {
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          stream: true,
          messages: apiMessages
        })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "content_block_delta" && data.delta?.text) {
                fullText += data.delta.text;
                setStreamingText(fullText);
              }
            } catch {}
          }
        }
      }

      setMessages(prev => [...prev, { role: "assistant", content: fullText }]);
      setStreamingText("");
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "⚠️ Connection error. Please try again." }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const stars = Array.from({ length: 60 }, (_, i) => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 1.5 + 0.5,
    opacity: Math.random() * 0.5 + 0.2,
    delay: Math.random() * 3
  }));

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at 20% 20%, #1a0f2e 0%, #0d0818 40%, #050308 100%)",
      fontFamily: "'EB Garamond', Georgia, serif",
      display: "flex",
      flexDirection: "column",
      position: "relative",
      overflow: "hidden"
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Cinzel:wght@400;600&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet" />

      {/* Star field */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        {stars.map((s, i) => (
          <div key={i} style={{
            position: "absolute",
            left: `${s.x}%`, top: `${s.y}%`,
            width: `${s.size}px`, height: `${s.size}px`,
            borderRadius: "50%",
            background: "#ffd700",
            opacity: s.opacity,
            animation: `twinkle ${2 + s.delay}s ease-in-out infinite alternate`,
            animationDelay: `${s.delay}s`
          }} />
        ))}
      </div>

      <style>{`
        @keyframes twinkle { from { opacity: 0.1; } to { opacity: 0.7; } }
        @keyframes pulse { 0%,100% { opacity:0.6; transform:scale(1); } 50% { opacity:1; transform:scale(1.08); } }
        @keyframes float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-6px); } }
        @keyframes cursor { 0%,100% { opacity:1; } 50% { opacity:0; } }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:rgba(255,215,0,0.3); border-radius:4px; }
        textarea { resize:none; }
        textarea::placeholder { color:rgba(200,184,154,0.45) !important; }
      `}</style>

      {/* Header */}
      <div style={{
        position: "relative", zIndex: 10,
        borderBottom: "1px solid rgba(255,215,0,0.15)",
        background: "rgba(10,5,20,0.8)",
        backdropFilter: "blur(12px)",
        padding: "16px 24px",
        display: "flex", alignItems: "center", gap: "14px"
      }}>
        <div style={{
          width: "44px", height: "44px",
          background: "radial-gradient(circle, rgba(255,215,0,0.3), rgba(255,140,0,0.1))",
          borderRadius: "50%",
          border: "1px solid rgba(255,215,0,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "22px",
          animation: "float 4s ease-in-out infinite"
        }}>🔮</div>
        <div>
          <div style={{ fontFamily: "'Cinzel Decorative', serif", fontSize: "16px", color: "#ffd700", letterSpacing: "2px" }}>NUMEROLOGY ANALYST</div>
          <div style={{ fontSize: "11px", color: "rgba(200,184,154,0.6)", letterSpacing: "3px", textTransform: "uppercase", marginTop: "1px" }}>Pythagorean · Chaldean · Vedic</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px" }}>
          <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#4ade80", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: "11px", color: "rgba(200,184,154,0.5)", letterSpacing: "1px" }}>ACTIVE</span>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", position: "relative", zIndex: 5, padding: "24px 0" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "0 20px" }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              marginBottom: "24px",
              display: "flex",
              flexDirection: "column",
              alignItems: msg.role === "user" ? "flex-end" : "flex-start"
            }}>
              <div style={{
                display: "flex", alignItems: "flex-start", gap: "10px",
                flexDirection: msg.role === "user" ? "row-reverse" : "row",
                maxWidth: msg.role === "user" ? "70%" : "100%"
              }}>
                <div style={{
                  width: "30px", height: "30px", borderRadius: "50%", flexShrink: 0,
                  background: msg.role === "user"
                    ? "linear-gradient(135deg, rgba(100,80,200,0.6), rgba(60,40,140,0.6))"
                    : "linear-gradient(135deg, rgba(255,215,0,0.3), rgba(200,140,0,0.2))",
                  border: msg.role === "user" ? "1px solid rgba(150,120,255,0.4)" : "1px solid rgba(255,215,0,0.35)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px", marginTop: "2px"
                }}>
                  {msg.role === "user" ? "✦" : "◈"}
                </div>
                <div style={{
                  background: msg.role === "user"
                    ? "linear-gradient(135deg, rgba(80,60,160,0.5), rgba(50,35,110,0.5))"
                    : "rgba(255,255,255,0.03)",
                  border: msg.role === "user"
                    ? "1px solid rgba(150,120,255,0.2)"
                    : "1px solid rgba(255,215,0,0.1)",
                  borderRadius: msg.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
                  padding: "14px 18px"
                }}>
                  {msg.role === "user"
                    ? <p style={{ color: "#d4c8f0", fontSize: "14px", margin: 0, lineHeight: "1.6" }}>{msg.content}</p>
                    : <MessageContent content={msg.content} />
                  }
                </div>
              </div>
            </div>
          ))}

          {/* Streaming */}
          {streamingText && (
            <div style={{ marginBottom: "24px", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", maxWidth: "100%" }}>
                <div style={{
                  width: "30px", height: "30px", borderRadius: "50%", flexShrink: 0,
                  background: "linear-gradient(135deg, rgba(255,215,0,0.3), rgba(200,140,0,0.2))",
                  border: "1px solid rgba(255,215,0,0.35)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px", marginTop: "2px", animation: "pulse 1.5s infinite"
                }}>◈</div>
                <div style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,215,0,0.1)",
                  borderRadius: "4px 16px 16px 16px",
                  padding: "14px 18px", flex: 1
                }}>
                  <MessageContent content={streamingText} />
                  <span style={{ display: "inline-block", width: "2px", height: "14px", background: "#ffd700", marginLeft: "2px", verticalAlign: "text-bottom", animation: "cursor 1s infinite" }} />
                </div>
              </div>
            </div>
          )}

          {loading && !streamingText && (
            <div style={{ display: "flex", gap: "8px", paddingLeft: "40px", marginBottom: "16px" }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: "7px", height: "7px", borderRadius: "50%", background: "#ffd700",
                  animation: `pulse 1.2s ease-in-out infinite`,
                  animationDelay: `${i * 0.2}s`
                }} />
              ))}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div style={{
        position: "relative", zIndex: 10,
        borderTop: "1px solid rgba(255,215,0,0.12)",
        background: "rgba(8,4,18,0.9)",
        backdropFilter: "blur(16px)",
        padding: "16px 20px"
      }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", display: "flex", gap: "12px", alignItems: "flex-end" }}>
          <div style={{
            flex: 1,
            background: "rgba(255,215,0,0.04)",
            border: "1px solid rgba(255,215,0,0.2)",
            borderRadius: "12px",
            padding: "12px 16px",
            transition: "border-color 0.2s"
          }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px"; }}
              onKeyDown={handleKey}
              placeholder="Enter your details or ask a question…"
              rows={1}
              style={{
                width: "100%", background: "transparent", border: "none", outline: "none",
                color: "#e8d5a3", fontSize: "14px", fontFamily: "'EB Garamond', serif",
                lineHeight: "1.6", overflow: "hidden"
              }}
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            style={{
              width: "44px", height: "44px", borderRadius: "10px",
              background: loading || !input.trim()
                ? "rgba(255,215,0,0.1)"
                : "linear-gradient(135deg, rgba(255,215,0,0.8), rgba(200,140,0,0.7))",
              border: "1px solid rgba(255,215,0,0.3)",
              color: loading || !input.trim() ? "rgba(255,215,0,0.3)" : "#1a0f00",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              fontSize: "18px", display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", flexShrink: 0
            }}
          >
            ◈
          </button>
        </div>
        <div style={{ maxWidth: "800px", margin: "8px auto 0", textAlign: "center" }}>
          <span style={{ fontSize: "11px", color: "rgba(200,184,154,0.3)", letterSpacing: "1.5px" }}>SHIFT+ENTER FOR NEWLINE · ENTER TO SEND</span>
        </div>
      </div>
    </div>
  );
}
