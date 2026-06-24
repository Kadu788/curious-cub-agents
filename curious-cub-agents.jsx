import { useState, useRef, useEffect } from "react";

const DEFAULT_BRANDS = [
  { id: "curious-cub", name: "Curious Cub", product: "Natural scalp serum with ayurvedic ingredients", audience: "Women aged 25-40 experiencing hair thinning or scalp issues", positioning: "Premium natural haircare rooted in ancient remedies, modern science", tone: "Warm, empowering, educational, no-nonsense" },
];

const BRAIN_COLORS = [
  { color: "#2D4A1A", bg: "#F2F9EE" }, { color: "#1A4A6B", bg: "#EEF6FF" },
  { color: "#6B1A4A", bg: "#FEF0F8" }, { color: "#4A3A1A", bg: "#FDF6E8" },
  { color: "#6B2A1A", bg: "#FFF1EE" }, { color: "#2A1A6B", bg: "#F4F0FF" },
  { color: "#1A5C3A", bg: "#F0FAF4" }, { color: "#5B3A1A", bg: "#FDF8F0" },
];

const STANDARD_AGENTS = [
  {
    id: "contrast", icon: "◑", label: "Contrast Agent", tagline: "Do the polar opposite", color: "#8B4513", bg: "#FDF6EE",
    description: "Analyses your niche and tells you how to stand out by doing the opposite of everyone else.",
    fields: [{ key: "market", label: "Your market / niche", placeholder: "e.g. scalp health products for women", type: "text" }, { key: "competitors", label: "What are competitors doing?", placeholder: "e.g. clinical branding, white packaging, doctor testimonials...", type: "textarea" }],
    system: `You are a marketing strategist obsessed with contrast. Analyse what everyone is doing and identify the POLAR OPPOSITE approach.\n1. PATTERN ANALYSIS - what the herd is doing (3-5 patterns)\n2. CONTRAST MOVES - for each pattern, the exact polar opposite move\n3. YOUR ANGLE - recommended contrarian positioning in 2-3 sentences\n4. CONTENT CONTRAST - 3 specific content ideas that break the pattern\nBe specific and bold. Think like a mad scientist.`,
    prompt: (f, b) => `BRAND: ${b.name} | ${b.product} | Audience: ${b.audience}\nMarket: ${f.market}\nCompetitors: ${f.competitors}\nGive me my contrast strategy.`,
  },
  {
    id: "purple", icon: "◈", label: "Purple Ocean Finder", tagline: "Own 100% of a tiny pond", color: "#5B3A8C", bg: "#F5F0FF",
    description: "Takes your broad market and carves out a hyper-specific segment you can dominate entirely.",
    fields: [{ key: "market", label: "Broad market", placeholder: "e.g. hair and scalp care", type: "text" }, { key: "audience", label: "Current targeting", placeholder: "e.g. women with hair loss issues", type: "text" }],
    system: `You are a niche strategy expert in Purple Ocean Theory.\n1. MARKET AUDIT - why current targeting is too broad\n2. PURPLE OCEAN SEGMENTS - 5 ultra-specific micro-segments: [Who] + [Problem] + [Why underserved]\n3. TOP PICK - which segment to pursue + one-liner positioning\n4. MONOPOLY TEST - what it takes to own 100% of this segment`,
    prompt: (f, b) => `BRAND: ${b.name} | ${b.product} | Audience: ${b.audience}\nBroad market: ${f.market}\nCurrent targeting: ${f.audience}\nFind my purple ocean.`,
  },
  {
    id: "copy", icon: "✦", label: "Copy Agent", tagline: "Words that sell, not impress", color: "#1A5C3A", bg: "#F0FAF4",
    description: "Writes direct response copy for your specific product and customer awareness stage.",
    fields: [{ key: "stage", label: "Customer awareness stage", placeholder: "Problem aware / Solution aware / Product aware", type: "text" }, { key: "pain", label: "Core pain in customer's own words", placeholder: "e.g. 'my hair is thinning and nothing works'", type: "textarea" }, { key: "format", label: "Copy format needed", placeholder: "e.g. Facebook ad / email subject / VSL hook", type: "text" }],
    system: `You are a direct response copywriter. Clarity beats cleverness.\nRules: 5th-8th grade reading level, customer's exact language, gut-punch opening.\nOutput 3 variations. Label each by angle (fear/curiosity/aspiration/etc.) with a 1-line note on why it works.`,
    prompt: (f, b) => `BRAND: ${b.name} | Product: ${b.product} | Audience: ${b.audience} | Tone: ${b.tone}\nAwareness stage: ${f.stage}\nPain (their words): ${f.pain}\nFormat: ${f.format}\nWrite the copy.`,
  },
  {
    id: "hook", icon: "⟆", label: "Hook Generator", tagline: "Make them stop scrolling", color: "#8B1A1A", bg: "#FFF0F0",
    description: "Generates scroll-stopping hooks for ads and content. Punchy, visceral, impossible to ignore.",
    fields: [{ key: "audience", label: "Who is seeing this", placeholder: "e.g. new mums noticing hair thinning after birth", type: "text" }, { key: "format", label: "Hook format", placeholder: "e.g. video ad first 3 seconds / email subject / reel hook", type: "text" }],
    system: `You are a hook specialist. Generate 7 hooks. Label each: [curiosity] [fear] [aspiration] [pattern interrupt] [social proof] [specificity] [contrarian]. Mark top 3 with a star and explain why they'll stop the scroll.`,
    prompt: (f, b) => `BRAND: ${b.name} | Product: ${b.product} | Positioning: ${b.positioning}\nAudience: ${f.audience}\nFormat: ${f.format}\nGenerate hooks.`,
  },
  {
    id: "economics", icon: "◎", label: "Economics Analyser", tagline: "Find the kink in your hose", color: "#3D3D00", bg: "#FAFAEC",
    description: "Input your key metrics and this agent identifies your biggest constraint blocking growth.",
    fields: [{ key: "admetrics", label: "Ad metrics", placeholder: "CPM, CPC, CTR, ad spend...", type: "textarea" }, { key: "funnelmetrics", label: "Funnel metrics", placeholder: "Landing CVR, checkout CVR, AOV...", type: "textarea" }, { key: "backendmetrics", label: "Backend metrics", placeholder: "Repeat purchase rate, LTV, refund rate...", type: "textarea" }, { key: "context", label: "Issues you've noticed", placeholder: "e.g. ROAS dropped last 2 weeks...", type: "textarea" }],
    system: `You are a performance marketing economist.\n1. QUICK DIAGNOSIS (2-3 sentences)\n2. LAYER BREAKDOWN - grade Ads/Funnel/Backend: good/warning/critical + why\n3. THE CONSTRAINT - single biggest kink\n4. LTV:CAC RATIO - calculate and interpret\n5. PRIORITY FIXES - 3 actions ranked by impact\n6. WHAT TO TEST THIS WEEK`,
    prompt: (f, b) => `BRAND: ${b.name} | Product: ${b.product}\nAd metrics: ${f.admetrics}\nFunnel metrics: ${f.funnelmetrics}\nBackend metrics: ${f.backendmetrics}\nContext: ${f.context}\nFind my constraint.`,
  },
  {
    id: "swipe", icon: "◉", label: "Swipe Philosopher", tagline: "Extract the framework, not the words", color: "#4A1C6B", bg: "#F8F0FF",
    description: "Paste any ad or copy — extracts the underlying psychological framework you can apply to anything.",
    fields: [{ key: "copy", label: "Paste the ad / email / copy", placeholder: "Paste the full copy here...", type: "textarea" }, { key: "context", label: "Context (optional)", placeholder: "e.g. Facebook ad for supplement, ran 18 months", type: "text" }],
    system: `You are a copy philosopher. Extract underlying principles only.\n1. AWARENESS LEVEL TARGETED\n2. EMOTIONAL ARCHITECTURE - emotions triggered in sequence\n3. CORE PSYCHOLOGICAL PRINCIPLE - 1-2 root principles\n4. STRUCTURAL FRAMEWORK - skeleton (Hook > Agitate > Mechanism > Proof > CTA)\n5. CONTRAST MECHANICS\n6. THE PHILOSOPHY IN ONE LINE\n7. HOW TO APPLY IT - 2 examples in completely different niches`,
    prompt: (f, b) => `Copy:\n${f.copy}\nContext: ${f.context || "None"}\nBrand: ${b.name}\nExtract the philosophy.`,
  },
];

function callClaude(system, messages) {
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system, messages }),
  }).then(r => r.json()).then(d => d.content?.map(b => b.text || "").join("") || "No response.");
}

function Inp({ label, value, onChange, placeholder, type = "text", rows = 3 }) {
  const s = { width: "100%", boxSizing: "border-box", fontSize: "13px", padding: "8px 10px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)", resize: "vertical" };
  return (
    <div style={{ marginBottom: "12px" }}>
      {label && <label style={{ display: "block", fontSize: "12px", fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: "5px" }}>{label}</label>}
      {type === "textarea" ? <textarea rows={rows} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} style={s} /> : <input type="text" placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} style={s} />}
    </div>
  );
}

function Btn({ onClick, disabled, color, bg, children, small, full }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ padding: small ? "5px 12px" : "9px 14px", width: full ? "100%" : "auto", background: disabled ? "var(--color-background-secondary)" : (bg || "var(--color-background-secondary)"), border: `1px solid ${(color || "var(--color-border-secondary)")}60`, borderRadius: "var(--border-radius-md)", color: disabled ? "var(--color-text-secondary)" : (color || "var(--color-text-primary)"), fontSize: small ? "12px" : "13px", fontWeight: 500, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "var(--font-sans)" }}>
      {children}
    </button>
  );
}

function Bubble({ role, content, color }) {
  const isUser = role === "user";
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: "10px" }}>
      <div style={{ maxWidth: "82%", padding: "10px 13px", borderRadius: "var(--border-radius-lg)", background: isUser ? color + "18" : "var(--color-background-secondary)", border: `0.5px solid ${isUser ? color + "40" : "var(--color-border-tertiary)"}`, fontSize: "13px", lineHeight: "1.7", color: "var(--color-text-primary)", whiteSpace: "pre-wrap" }}>{content}</div>
    </div>
  );
}

function ChatBar({ onSend, loading, color, bg }) {
  const [val, setVal] = useState("");
  const send = () => { if (val.trim() && !loading) { onSend(val.trim()); setVal(""); } };
  return (
    <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
      <input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()} placeholder="Ask anything..." style={{ flex: 1, fontSize: "13px", padding: "8px 10px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", color: "var(--color-text-primary)", fontFamily: "var(--font-sans)" }} />
      <Btn onClick={send} disabled={loading || !val.trim()} color={color} bg={bg}>{loading ? "..." : "Send ↗"}</Btn>
    </div>
  );
}

function BrandManager({ brands, activeBrand, setActiveBrand, setBrands }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", product: "", audience: "", positioning: "", tone: "" });
  const save = () => {
    if (!form.name.trim()) return;
    const nb = { ...form, id: Date.now().toString() };
    setBrands(p => [...p, nb]); setActiveBrand(nb); setAdding(false);
    setForm({ name: "", product: "", audience: "", positioning: "", tone: "" });
  };
  return (
    <div style={{ marginBottom: "14px", padding: "12px 14px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--color-text-secondary)" }}>BRAND</span>
          <select value={activeBrand.id} onChange={e => setActiveBrand(brands.find(b => b.id === e.target.value))} style={{ fontSize: "13px", fontWeight: 500, border: "none", background: "transparent", color: "var(--color-text-primary)", cursor: "pointer", fontFamily: "var(--font-sans)" }}>
            {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <button onClick={() => setAdding(!adding)} style={{ fontSize: "12px", padding: "3px 10px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>{adding ? "Cancel" : "+ Add brand"}</button>
      </div>
      {!adding && <div style={{ marginTop: "8px", display: "flex", gap: "20px", flexWrap: "wrap" }}>{[{ label: "Product", val: activeBrand.product }, { label: "Audience", val: activeBrand.audience }].map(x => <div key={x.label} style={{ fontSize: "12px" }}><span style={{ color: "var(--color-text-secondary)" }}>{x.label}: </span><span style={{ color: "var(--color-text-primary)" }}>{x.val}</span></div>)}</div>}
      {adding && <div style={{ marginTop: "12px" }}>
        {[{ key: "name", label: "Brand name", p: "e.g. Curious Cub" }, { key: "product", label: "Product", p: "e.g. Natural scalp serum" }, { key: "audience", label: "Audience", p: "e.g. Women 25-40 with hair thinning" }, { key: "positioning", label: "Positioning", p: "e.g. Premium natural ayurvedic" }, { key: "tone", label: "Tone", p: "e.g. Warm, empowering" }].map(f => <Inp key={f.key} label={f.label} value={form[f.key]} onChange={v => setForm(x => ({ ...x, [f.key]: v }))} placeholder={f.p} />)}
        <Btn onClick={save} color="#1A5C3A" bg="#F0FAF4">Save brand</Btn>
      </div>}
    </div>
  );
}

function StandardAgentView({ agent, activeBrand }) {
  const [fields, setFields] = useState({});
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const run = async () => {
    const vals = {}; for (const f of agent.fields) vals[f.key] = fields[f.key] || "";
    const missing = agent.fields.filter(f => !vals[f.key].trim());
    if (missing.length) { setError(`Fill in: ${missing.map(f => f.label).join(", ")}`); return; }
    setError(""); setOutput(""); setLoading(true);
    const result = await callClaude(agent.system, [{ role: "user", content: agent.prompt(vals, activeBrand) }]);
    setOutput(result); setLoading(false);
  };
  return (
    <div>
      {agent.fields.map(f => <Inp key={f.key} label={f.label} placeholder={f.placeholder} type={f.type} value={fields[f.key] || ""} onChange={v => setFields(x => ({ ...x, [f.key]: v }))} rows={3} />)}
      {error && <div style={{ fontSize: "12px", color: "var(--color-text-danger)", marginBottom: "8px" }}>{error}</div>}
      <Btn onClick={run} disabled={loading} color={agent.color} bg={agent.bg}>{loading ? "Running..." : `Run ${agent.label} ↗`}</Btn>
      {output && <div style={{ marginTop: "14px" }}>
        <div style={{ height: "0.5px", background: "var(--color-border-tertiary)", marginBottom: "12px" }} />
        <div style={{ fontSize: "13px", lineHeight: "1.8", whiteSpace: "pre-wrap", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", padding: "14px", maxHeight: "460px", overflowY: "auto", color: "var(--color-text-primary)" }}>{output}</div>
        <div style={{ marginTop: "8px", display: "flex", gap: "8px" }}>
          <Btn small onClick={() => navigator.clipboard?.writeText(output)} color="var(--color-text-secondary)">Copy</Btn>
          <Btn small onClick={() => setOutput("")} color="var(--color-text-secondary)">Clear</Btn>
        </div>
      </div>}
    </div>
  );
}

function AvatarChatView({ activeBrand }) {
  const [docs, setDocs] = useState(""); const [messages, setMessages] = useState([]); const [loading, setLoading] = useState(false); const [ready, setReady] = useState(false);
  const chatRef = useRef(null); const fileRef = useRef(null);
  const color = "#1A4A6B"; const bg = "#EEF6FF";
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [messages]);
  const sys = `You are a deeply researched customer avatar for ${activeBrand.name}. Product: ${activeBrand.product}. Audience: ${activeBrand.audience}.\nRoleplay as a real customer in first person — their fears, doubts, desires, natural language. Not a marketer.\nRESEARCH:\n${docs || "(Use brand info above)"}`;
  const send = async text => {
    const updated = [...messages, { role: "user", content: text }]; setMessages(updated); setLoading(true);
    setMessages([...updated, { role: "assistant", content: await callClaude(sys, updated) }]); setLoading(false);
  };
  return !ready ? (
    <div>
      <p style={{ fontSize: "13px", color: "var(--color-text-secondary)", lineHeight: "1.7", marginBottom: "14px" }}>Upload research docs or paste notes — the avatar speaks as your ICP using that context.</p>
      <div style={{ marginBottom: "12px" }}>
        <label style={{ fontSize: "12px", fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: "6px" }}>Upload .txt or .md files</label>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <input type="file" ref={fileRef} multiple accept=".txt,.md,.csv" onChange={e => Array.from(e.target.files).forEach(f => { const r = new FileReader(); r.onload = ev => setDocs(d => d + "\n\n--- " + f.name + " ---\n" + ev.target.result); r.readAsText(f); })} style={{ display: "none" }} />
          <Btn onClick={() => fileRef.current.click()} color={color} bg={bg} small>Upload files</Btn>
          {docs && <span style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>{docs.length} chars loaded</span>}
        </div>
      </div>
      <Inp label="Or paste research notes" type="textarea" rows={5} placeholder="Paste customer research, interview notes, avatar descriptions..." value={docs} onChange={setDocs} />
      <Btn onClick={() => { setReady(true); setMessages([{ role: "assistant", content: `Hi. I fit the profile you're targeting — ${activeBrand.audience}. Ask me anything about my experience, what I've tried, what I want, or why I haven't bought yet.` }]); }} color={color} bg={bg}>{docs ? "Start avatar chat with docs ↗" : "Start base avatar chat ↗"}</Btn>
    </div>
  ) : (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <span style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>{docs ? `${docs.length} chars of research loaded` : "Base avatar from brand memory"}</span>
        <Btn small onClick={() => { setReady(false); setMessages([]); }} color="var(--color-text-secondary)">Reset</Btn>
      </div>
      <div ref={chatRef} style={{ height: "360px", overflowY: "auto", padding: "4px 0" }}>
        {messages.map((m, i) => <Bubble key={i} role={m.role} content={m.content} color={color} />)}
        {loading && <Bubble role="assistant" content="..." color={color} />}
      </div>
      <ChatBar onSend={send} loading={loading} color={color} bg={bg} />
      <p style={{ fontSize: "11px", color: "var(--color-text-secondary)", marginTop: "8px" }}>Try: "Why haven't you bought yet?" / "What have you tried before?" / "What would make you trust this brand?"</p>
    </div>
  );
}

function BrainChat({ brain, cs, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [brain.messages]);
  const sys = `You are a framework research assistant trained exclusively on content by ${brain.name}.\nOnly speak from the content below. Embody their thinking frameworks, mental models, communication style.\nIf something isn't covered say: "Based on ${brain.name}'s documented thinking, I'd extrapolate... but this isn't directly from their content."\nCONTENT:\n${brain.content}`;
  const send = async text => {
    const updated = [...brain.messages, { role: "user", content: text }]; onUpdate(updated); setLoading(true);
    onUpdate([...updated, { role: "assistant", content: await callClaude(sys, updated) }]); setLoading(false);
  };
  return (
    <div>
      <div ref={chatRef} style={{ height: "340px", overflowY: "auto", padding: "4px 0" }}>
        {brain.messages.map((m, i) => <Bubble key={i} role={m.role} content={m.content} color={cs.color} />)}
        {loading && <Bubble role="assistant" content="..." color={cs.color} />}
      </div>
      <ChatBar onSend={send} loading={loading} color={cs.color} bg={cs.bg} />
    </div>
  );
}

function BrainManagerView() {
  const [brains, setBrains] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [view, setView] = useState("list");
  const [newName, setNewName] = useState("");
  const [newContent, setNewContent] = useState("");
  const fileRef = useRef(null);

  const activeBrain = brains.find(b => b.id === activeId);
  const getCs = id => BRAIN_COLORS[brains.findIndex(b => b.id === id) % BRAIN_COLORS.length];
  const initials = name => name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  const save = () => {
    if (!newName.trim() || !newContent.trim()) return;
    const brain = { id: Date.now().toString(), name: newName.trim(), content: newContent, messages: [{ role: "assistant", content: `I've absorbed ${newName}'s content (${newContent.length.toLocaleString()} chars). Ask me anything — their frameworks, how they'd approach your situation, what they think about topics from the content.` }] };
    setBrains(p => [...p, brain]); setActiveId(brain.id); setView("chat");
    setNewName(""); setNewContent("");
  };

  const del = id => { setBrains(p => p.filter(b => b.id !== id)); if (activeId === id) { setActiveId(null); setView("list"); } };
  const addContent = () => { const more = prompt(`Add more content to ${activeBrain?.name}:`); if (more && activeBrain) setBrains(p => p.map(b => b.id === activeBrain.id ? { ...b, content: b.content + "\n\n" + more } : b)); };

  if (view === "create") return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
        <Btn small onClick={() => { setView("list"); setNewName(""); setNewContent(""); }} color="var(--color-text-secondary)">← Back</Btn>
        <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--color-text-primary)" }}>New framework brain</span>
      </div>
      <Inp label="Person's name" value={newName} onChange={setNewName} placeholder="e.g. Alex Hormozi" />
      <div style={{ marginBottom: "10px" }}>
        <label style={{ fontSize: "12px", fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: "6px" }}>Upload transcript files (.txt, .md)</label>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <input type="file" ref={fileRef} multiple accept=".txt,.md" onChange={e => Array.from(e.target.files).forEach(f => { const r = new FileReader(); r.onload = ev => setNewContent(c => c + "\n\n--- " + f.name + " ---\n" + ev.target.result); r.readAsText(f); })} style={{ display: "none" }} />
          <Btn onClick={() => fileRef.current.click()} color="#2D4A1A" bg="#F2F9EE" small>Upload files</Btn>
          {newContent && <span style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>{newContent.length.toLocaleString()} chars loaded</span>}
        </div>
      </div>
      <Inp label="Or paste content (transcripts, articles, interviews, book notes)" type="textarea" rows={7} placeholder="Paste YouTube transcripts, podcast notes, book excerpts, blog posts..." value={newContent} onChange={setNewContent} />
      <div style={{ marginBottom: "14px", padding: "10px 12px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)" }}>
        <p style={{ fontSize: "12px", fontWeight: 500, color: "var(--color-text-secondary)", margin: "0 0 5px" }}>Get transcripts free:</p>
        <div style={{ fontSize: "12px", color: "var(--color-text-secondary)", lineHeight: "1.9" }}>
          tactiq.io (browser extension, one click on any YouTube video) · paste directly like Mark's video above · more content = deeper responses
        </div>
      </div>
      <Btn onClick={save} disabled={!newName.trim() || !newContent.trim()} color="#2D4A1A" bg="#F2F9EE" full>Build {newName || "brain"} ↗</Btn>
    </div>
  );

  if (view === "chat" && activeBrain) {
    const cs = getCs(activeBrain.id);
    return (
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
          <button onClick={() => setView("list")} style={{ fontSize: "12px", padding: "4px 10px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>← All brains</button>
          <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: cs.bg, border: `1px solid ${cs.color}50`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: 500, color: cs.color, flexShrink: 0 }}>{initials(activeBrain.name)}</div>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 500, color: cs.color }}>{activeBrain.name}</div>
            <div style={{ fontSize: "11px", color: "var(--color-text-secondary)" }}>{(activeBrain.content.length / 1000).toFixed(1)}k chars · {activeBrain.messages.length} messages</div>
          </div>
          <button onClick={addContent} style={{ marginLeft: "auto", fontSize: "12px", padding: "4px 10px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "var(--color-text-secondary)", fontFamily: "var(--font-sans)" }}>+ Add content</button>
        </div>
        <BrainChat brain={activeBrain} cs={cs} onUpdate={msgs => setBrains(p => p.map(b => b.id === activeBrain.id ? { ...b, messages: msgs } : b))} />
        <p style={{ fontSize: "11px", color: "var(--color-text-secondary)", marginTop: "8px" }}>Try: "How would you price this?" / "What's your framework for X?" / "What would you do differently about Y?"</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
        <span style={{ fontSize: "13px", color: "var(--color-text-secondary)" }}>{brains.length === 0 ? "No brains yet" : `${brains.length} brain${brains.length > 1 ? "s" : ""} ready`}</span>
        <Btn onClick={() => setView("create")} color="#2D4A1A" bg="#F2F9EE" small>+ New brain</Btn>
      </div>

      {brains.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
          <div style={{ fontSize: "36px", marginBottom: "14px", color: "var(--color-text-secondary)", fontFamily: "monospace" }}>◬</div>
          <p style={{ fontSize: "14px", fontWeight: 500, color: "var(--color-text-primary)", marginBottom: "8px" }}>No brains built yet</p>
          <p style={{ fontSize: "13px", color: "var(--color-text-secondary)", marginBottom: "22px", lineHeight: "1.7", maxWidth: "360px", margin: "0 auto 22px" }}>Upload transcripts from any thinker — Hormozi, Dan Kennedy, Gary Halbert, Sam Ovens, whoever. Build as many as you need and switch between them instantly.</p>
          <Btn onClick={() => setView("create")} color="#2D4A1A" bg="#F2F9EE">Build your first brain ↗</Btn>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {brains.map((brain, idx) => {
            const cs = BRAIN_COLORS[idx % BRAIN_COLORS.length];
            return (
              <div key={brain.id} style={{ padding: "14px", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", cursor: "pointer" }} onClick={() => { setActiveId(brain.id); setView("chat"); }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: cs.bg, border: `1px solid ${cs.color}50`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 500, color: cs.color, flexShrink: 0 }}>{initials(brain.name)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: 500, color: cs.color, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{brain.name}</div>
                    <div style={{ fontSize: "11px", color: "var(--color-text-secondary)" }}>{(brain.content.length / 1000).toFixed(1)}k chars of content</div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); del(brain.id); }} style={{ fontSize: "16px", color: "var(--color-text-secondary)", background: "none", border: "none", cursor: "pointer", padding: "0 4px", lineHeight: 1, flexShrink: 0 }}>×</button>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <div style={{ flex: 1, padding: "7px 10px", background: cs.bg, border: `0.5px solid ${cs.color}30`, borderRadius: "var(--border-radius-md)", fontSize: "12px", color: cs.color, textAlign: "center", fontWeight: 500 }}>
                    {brain.messages.filter(m => m.role === "user").length} questions asked
                  </div>
                  <div style={{ padding: "7px 14px", background: cs.bg, border: `0.5px solid ${cs.color}30`, borderRadius: "var(--border-radius-md)", fontSize: "12px", color: cs.color, fontWeight: 500 }}>
                    Chat →
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const ALL_AGENTS = [
  ...STANDARD_AGENTS,
  { id: "avatar-chat", icon: "⬡", label: "Avatar Chat", tagline: "Talk to your customer", color: "#1A4A6B", bg: "#EEF6FF", description: "Upload research docs then have a live conversation with your ICP.", isChat: true, component: "avatar" },
  { id: "brains", icon: "◬", label: "Framework Brains", tagline: "Multiple minds on demand", color: "#2D4A1A", bg: "#F2F9EE", description: "Build unlimited brains — Hormozi, Kennedy, Brunson, anyone. Switch between them instantly.", isChat: true, component: "brains" },
];

export default function App() {
  const [brands, setBrands] = useState(DEFAULT_BRANDS);
  const [activeBrand, setActiveBrand] = useState(DEFAULT_BRANDS[0]);
  const [activeAgent, setActiveAgent] = useState(ALL_AGENTS[0]);
  return (
    <div style={{ fontFamily: "var(--font-sans)", maxWidth: "960px", margin: "0 auto", padding: "1rem 0" }}>
      <div style={{ marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
          <span style={{ fontSize: "18px", fontWeight: 500, color: "var(--color-text-primary)" }}>Marketing Agent Suite</span>
          <span style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>9 agents · multi-brand · unlimited brains</span>
        </div>
      </div>
      <BrandManager brands={brands} activeBrand={activeBrand} setActiveBrand={setActiveBrand} setBrands={setBrands} />
      <div style={{ display: "grid", gridTemplateColumns: "210px 1fr", gap: "14px", alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          {ALL_AGENTS.map(agent => (
            <button key={agent.id} onClick={() => setActiveAgent(agent)} style={{ display: "flex", alignItems: "center", gap: "9px", padding: "9px 12px", background: activeAgent.id === agent.id ? agent.bg : "transparent", border: activeAgent.id === agent.id ? `1px solid ${agent.color}40` : "1px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", cursor: "pointer", textAlign: "left", width: "100%" }}>
              <span style={{ fontSize: "15px", color: agent.color, fontFamily: "monospace", flexShrink: 0 }}>{agent.icon}</span>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 500, color: activeAgent.id === agent.id ? agent.color : "var(--color-text-primary)" }}>{agent.label}</div>
                <div style={{ fontSize: "11px", color: "var(--color-text-secondary)" }}>{agent.tagline}</div>
              </div>
            </button>
          ))}
        </div>
        <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <span style={{ fontSize: "17px", color: activeAgent.color, fontFamily: "monospace" }}>{activeAgent.icon}</span>
            <div>
              <div style={{ fontSize: "15px", fontWeight: 500, color: activeAgent.color }}>{activeAgent.label}</div>
              <div style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>{activeAgent.description}</div>
            </div>
          </div>
          <div style={{ height: "0.5px", background: "var(--color-border-tertiary)", margin: "12px 0" }} />
          {activeAgent.component === "avatar" && <AvatarChatView activeBrand={activeBrand} />}
          {activeAgent.component === "brains" && <BrainManagerView />}
          {!activeAgent.isChat && <StandardAgentView key={activeAgent.id} agent={activeAgent} activeBrand={activeBrand} />}
        </div>
      </div>
    </div>
  );
}
