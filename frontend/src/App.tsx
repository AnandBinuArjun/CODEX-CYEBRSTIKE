import { useState, useEffect, useCallback, useRef } from "react";
import { 
  LayoutGrid, 
  MessageSquare, 
  Wrench, 
  ShieldAlert, 
  Settings, 
  Sun, 
  Moon, 
  Terminal, 
  Zap, 
  Database, 
  Activity, 
  Cpu, 
  Radar, 
  Scan, 
  Monitor, 
  MoreVertical, 
  Plus, 
  FileText, 
  Folder, 
  Command,
  Menu,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

// Types
type Section = "dashboard" | "chat" | "tools" | "vulnerabilities" | "webshell" | "settings";

interface Vulnerability {
  id: string;
  name: string;
  severity: string;
  status: string;
  discovery_date: string;
}

interface Conversation {
  id: string;
  title: string;
  role: string;
  created_at: string;
}

interface WebShell {
  id: string;
  name: string;
  url: string;
  shell_type: string;
  method: string;
  remark: string;
}

const initialNodes = [
  { 
    id: "target-1", 
    position: { x: 50, y: 100 }, 
    data: { label: "Target: 192.168.1.105" }, 
    style: { background: "rgba(0, 245, 255, 0.1)", color: "#00F5FF", fontWeight: "900", border: "2px solid #00F5FF" } 
  },
  { 
    id: "tool-1", 
    position: { x: 300, y: 50 }, 
    data: { label: "Nmap Scanner" },
    style: { background: "rgba(157, 0, 255, 0.1)", color: "#A855F7", border: "2px solid #9D00FF" } 
  },
  { 
    id: "vuln-1", 
    position: { x: 550, y: 100 }, 
    data: { label: "CVE FOUND" },
    style: { background: "rgba(255, 0, 122, 0.1)", color: "#FF007A", border: "2px solid #FF007A" } 
  },
];

const initialEdges = [
  { id: "e1-2", source: "target-1", target: "tool-1", animated: true, style: { stroke: "#9D00FF" } },
  { id: "e2-3", source: "tool-1", target: "vuln-1", animated: true, style: { stroke: "#FF007A" } },
];

const CyberPanel = ({ children, className, title, icon, actions }: { children: any, className?: string, title?: string, icon?: any, actions?: any }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    className={`glass rounded-xl border border-accent-cyan/10 nm-flat corner-bracket overflow-hidden p-6 scanline flex flex-col ${className}`}>
    <div className="inner-bracket" />
    {title && (
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-accent-cyan/10 text-accent-cyan">
            {icon || <Scan size={18} />}
          </div>
          <h3 className="font-heading font-black text-sm tracking-[0.2em] uppercase text-text/80">{title}</h3>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    )}
    <div className="flex-1 overflow-hidden flex flex-col">
      {children}
    </div>
  </motion.div>
);

const StatCard = ({ label, value, icon, color }: any) => (
  <div className="glass nm-flat rounded-2xl p-6 corner-bracket flex items-center gap-6">
    <div className="inner-bracket" />
    <div className={`p-4 rounded-xl bg-accent-${color}/10 text-accent-${color} nm-inset border border-white/5`}>
      {icon}
    </div>
    <div>
      <span className="text-[10px] font-black uppercase tracking-widest text-text/40">{label}</span>
      <div className="text-2xl font-black text-accent-cyan">{value}</div>
    </div>
  </div>
);

const ToolCard = ({ name }: { name: string }) => (
  <CyberPanel title={name.toUpperCase()} className="h-[220px]">
    <p className="text-xs opacity-60 mb-8 line-clamp-3">Specialized security module for automated analysis on targets using {name} engine.</p>
    <button className="mt-auto w-full py-3 rounded-lg bg-accent-purple/10 border border-accent-purple/30 text-accent-purple font-black text-[10px] uppercase tracking-widest hover:bg-accent-purple/20 transition-all">
      Launch Module
    </button>
  </CyberPanel>
);

const translations: any = {
  en: {
    dashboard: "Tactical Grid",
    chat: "Orchestration",
    tools: "Armory",
    vulnerabilities: "Incident Archive",
    webshell: "WebShell Core",
    settings: "System Config",
    active_nodes: "Active Nodes",
    incidents: "Incidents",
    threads: "Threads",
    uptime: "Uptime",
    commit_changes: "Commit Changes",
    platform_config: "SYSTEM CONFIG",
    neural_engine: "NEURAL ENGINE",
    operations: "OPERATIONS"
  },
  es: {
    dashboard: "Red Táctica",
    chat: "Orquestación",
    tools: "Armería",
    vulnerabilities: "Archivo de Incidentes",
    webshell: "Núcleo WebShell",
    settings: "Configuración",
    active_nodes: "Nodos Activos",
    incidents: "Incidentes",
    threads: "Hilos",
    uptime: "Tiempo Activo",
    commit_changes: "Guardar Cambios",
    platform_config: "CONFIGURACIÓN DEL SISTEMA",
    neural_engine: "MOTOR NEURAL",
    operations: "OPERACIONES"
  },
  fr: {
    dashboard: "Grille Tactique",
    chat: "Orchestration",
    tools: "Armurerie",
    vulnerabilities: "Archive d'Incidents",
    webshell: "Cœur WebShell",
    settings: "Configuration",
    active_nodes: "Nœuds Actifs",
    incidents: "Incidents",
    threads: "Fils",
    uptime: "Disponibilité",
    commit_changes: "Enregistrer",
    platform_config: "CONFIGURATION SYSTÈME",
    neural_engine: "MOTEUR NEURAL",
    operations: "OPÉRATIONS"
  }
};

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [language, setLanguage] = useState<"en" | "es" | "fr">("en");
  const t = (key: string) => translations[language][key] || key;

  const [activeTab, setActiveTab] = useState<Section>("dashboard");
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tools, setTools] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [webshells, setWebshells] = useState<WebShell[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [terminalLogs, setTerminalLogs] = useState<{msg: string, type: string}[]>([
    { msg: "SYSTEM KERNEL INITIALIZED [v4.2-STABLE]", type: "info" },
    { msg: "NODE 8082:CORE CONNECTED VIA MCP-TLS", type: "info" },
    { msg: "READY FOR TACTICAL INPUT...", type: "info" }
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [vResp, cResp, tResp, rResp, wResp, confResp] = await Promise.all([
        fetch("/api/vulnerabilities"),
        fetch("/api/conversations"),
        fetch("/api/tools"),
        fetch("/api/roles"),
        fetch("/api/webshell/connections"),
        fetch("/api/config")
      ]);
      const vData = await vResp.json();
      const cData = await cResp.json();
      const tData = await tResp.json();
      const rData = await rResp.json();
      const wData = await wResp.json();
      const confData = await confResp.json();

      setVulnerabilities(vData.vulnerabilities || []);
      setConversations(cData.conversations || []);
      setTools(tData.tools || []);
      setRoles(rData.roles || []);
      setWebshells(wData.connections || []);
      if (!confData.error) setConfig(confData);
    } catch (err) { console.error(err); }
  };

  const saveConfig = async () => {
    setIsSaving(true);
    try {
      const resp = await fetch("/api/config/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      if (resp.ok) alert("Neural configuration synchronized.");
    } catch (e) { console.error(e); }
    setIsSaving(false);
  };

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  useEffect(() => {
    if (activeConversation) loadConversation(activeConversation);
  }, [activeConversation]);

  const loadConversation = async (id: string) => {
    const resp = await fetch(`/api/conversations/${id}`);
    const data = await resp.json();
    setMessages(data.messages || []);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !activeConversation) return;
    const msg = chatInput;
    setChatInput("");
    setMessages(prev => [...prev, { role: "user", content: msg }]);
    const resp = await fetch("/api/conversations/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation_id: activeConversation, content: msg })
    });
    const data = await resp.json();
    setMessages(prev => [...prev, { role: "assistant", content: data.response }]);
    setTerminalLogs(prev => [...prev, { msg: `[AI] ${data.response}`, type: "info" }]);
  };

  const createNewConversation = async () => {
    const resp = await fetch("/api/conversations", { method: "POST" });
    const data = await resp.json();
    setConversations(prev => [data, ...prev]);
    setActiveConversation(data.id);
    setActiveTab("chat");
  };

  const toggleTheme = useCallback(() => setTheme(prev => prev === "dark" ? "light" : "dark"), []);

  const sidebarItems = [
    { id: "dashboard", icon: <LayoutGrid size={20} />, label: t("dashboard") },
    { id: "chat", icon: <MessageSquare size={20} />, label: t("chat") },
    { id: "tools", icon: <Wrench size={20} />, label: t("tools") },
    { id: "vulnerabilities", icon: <ShieldAlert size={20} />, label: t("vulnerabilities") },
    { id: "webshell", icon: <Command size={20} />, label: t("webshell") },
    { id: "settings", icon: <Settings size={20} />, label: t("settings") },
  ];

  return (
    <div className={`min-h-screen ${theme} bg-background font-body select-none transition-colors duration-500 overflow-x-hidden`}>
      <div className="app-container">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 glass border-b border-accent-cyan/20 z-50">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-accent-cyan/20 rounded-lg">
                 <Zap size={20} className="text-accent-cyan animate-pulse" />
              </div>
              <h1 className="text-xl font-black text-accent-cyan tracking-tighter">CODEX CYEBRSTIKE</h1>
           </div>
           <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-accent-cyan/10 text-accent-cyan"
           >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
           </button>
        </div>

        {/* Desktop Top Header */}
        <header className="hidden md:flex h-16 border-b glass items-center justify-between px-8 z-[100] scanline">
          <div className="flex items-center gap-8">
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-cyan/20 flex items-center justify-center text-accent-cyan shadow-[0_0_20px_rgba(0,245,255,0.4)] relative">
                <Zap size={22} fill="currentColor" />
              </div>
              <h1 className="font-heading text-2xl font-black tracking-tighter neon-text-cyan uppercase">
                CODEX <span className="opacity-50 font-light">CYEBRSTIKE</span>
              </h1>
            </motion.div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-neon-green/60" />
                <span className="text-[10px] uppercase font-black tracking-widest text-text/50">Heartbeat: <span className="text-accent-cyan">ACTIVE</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Monitor size={16} className="text-accent-purple" />
                <span className="text-[10px] uppercase font-black tracking-widest text-text/50">Node: <span className="text-accent-purple font-mono">8082:CORE</span></span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="glass nm-inset px-4 py-2 rounded-lg border-border/10 flex items-center gap-4">
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-transparent text-[10px] font-black uppercase tracking-widest focus:outline-none cursor-pointer border-r border-text/10 pr-4"
              >
                <option value="en">EN</option>
                <option value="es">ES</option>
                <option value="fr">FR</option>
              </select>
              <div className="flex items-center gap-2">
                <Radar size={16} className="text-accent-cyan" />
                <select className="bg-transparent text-[11px] font-black uppercase tracking-widest focus:outline-none cursor-pointer">
                  {roles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </div>
            <motion.button whileHover={{ scale: 1.1 }} onClick={toggleTheme} className="w-10 h-10 rounded-lg glass border flex items-center justify-center text-accent-cyan">
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </motion.button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden relative">
          {/* Navigation Sidebar */}
          <aside className={`
            fixed md:relative inset-y-0 left-0 z-40 w-80 md:w-20 transition-all duration-500 glass border-r border-accent-cyan/10 flex flex-col items-center pt-24 md:pt-8 pb-8 gap-8
            ${mobileMenuOpen ? 'translate-x-0 shadow-[20px_0_60px_rgba(0,0,0,0.8)]' : '-translate-x-full md:translate-x-0'}
          `}>
            {sidebarItems.map(item => (
              <motion.button
                key={item.id}
                whileHover={{ scale: 1.2, x: 5 }}
                onClick={() => {
                  setActiveTab(item.id as Section);
                  setMobileMenuOpen(false);
                }}
                className={`
                  group relative p-4 rounded-xl transition-all duration-300 flex items-center w-full md:w-auto px-10 md:px-4
                  ${activeTab === item.id ? 'bg-accent-cyan/20 text-accent-cyan' : 'text-text/40 hover:text-text hover:bg-text/5'}
                `}
              >
                {item.icon}
                <span className="md:hidden ml-6 font-black uppercase text-xs tracking-[0.2em]">{item.label}</span>
                <span className="sidebar-tooltip hidden md:block absolute left-20 px-4 py-2 rounded-lg text-xs font-black tracking-widest opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap z-50 pointer-events-none uppercase">
                   {item.label}
                   <div className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-inherit rotate-45 border-l border-b border-accent-cyan/20" />
                </span>
              </motion.button>
            ))}
            <div className="mt-auto flex flex-col gap-6">
               <motion.button whileHover={{ scale: 1.1 }} onClick={createNewConversation} className="w-12 h-12 rounded-xl bg-accent-cyan/20 border border-accent-cyan/40 flex items-center justify-center text-accent-cyan shadow-[0_0_15px_rgba(0,245,255,0.2)]">
                 <Plus size={24} />
               </motion.button>
               <div className="w-12 h-12 rounded-full border-2 border-accent-pink/50 p-1">
                 <img src="https://avatar.vercel.sh/cyber-ops" className="rounded-full" alt="avatar" />
              </div>
            </div>
          </aside>

          {/* Main Content Viewport */}
          <main className="flex-1 overflow-y-auto relative p-4 md:p-8">
            <AnimatePresence mode="wait">
              {activeTab === "dashboard" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                    <StatCard label={t("active_nodes")} value={webshells.length} icon={<Cpu size={20} />} color="cyan" />
                    <StatCard label={t("incidents")} value={vulnerabilities.length} icon={<ShieldAlert size={20} />} color="pink" />
                    <StatCard label={t("threads")} value={conversations.length} icon={<MessageSquare size={20} />} color="purple" />
                    <StatCard label={t("uptime")} value="99.9%" icon={<Activity size={20} />} color="cyan" />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 relative">
                      <CyberPanel title="OPERATIONAL MESH" icon={<Radar size={18} />}>
                        <div className="h-[400px] md:h-[500px]">
                           <ReactFlow nodes={initialNodes} edges={initialEdges} fitView className="graph-canvas">
                              <Background color="rgba(0, 245, 255, 0.05)" />
                           </ReactFlow>
                        </div>
                      </CyberPanel>
                    </div>
                    <div className="space-y-8">
                       <CyberPanel title="KERNEL FEED" icon={<Terminal size={18} />}>
                          <div className="h-[300px] lg:h-[400px] overflow-y-auto space-y-4 font-mono text-[10px] pr-2 no-scrollbar">
                             {terminalLogs.map((log, i) => (
                                <div key={i} className={`p-3 rounded-lg border-l-2 ${log.type === 'error' ? 'bg-accent-pink/5 border-accent-pink' : 'bg-accent-cyan/5 border-accent-cyan'}`}>
                                   <p className="text-text/70">{log.msg}</p>
                                </div>
                             ))}
                             <div ref={terminalEndRef} />
                          </div>
                       </CyberPanel>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "chat" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col md:flex-row gap-8">
                  <div className="w-full md:w-80 glass border-r flex flex-col p-4 gap-4 md:h-full">
                     <h2 className="text-[10px] font-black tracking-widest uppercase opacity-40 px-4">Active Threads</h2>
                     <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 max-h-[200px] md:max-h-none">
                        {conversations.map(c => (
                          <button key={c.id} onClick={() => setActiveConversation(c.id)}
                            className={`w-full text-left p-4 rounded-xl border transition-all ${activeConversation === c.id ? "bg-accent-cyan/10 border-accent-cyan/40" : "border-transparent hover:bg-white/5"}`}
                          >
                             <div className="text-xs font-bold truncate">{c.title}</div>
                             <div className="text-[9px] font-black uppercase opacity-20 mt-1">{c.role}</div>
                          </button>
                        ))}
                     </div>
                  </div>
                  <div className="flex-1 flex flex-col gap-6 h-full min-h-[500px]">
                     <CyberPanel title={activeConversation ? conversations.find(c => c.id === activeConversation)?.title : "Orchestration Channel"} className="flex-1 p-0">
                        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 no-scrollbar">
                           {messages.map((m, i) => (
                             <div key={i} className={`flex gap-4 md:gap-6 ${m.role === 'assistant' ? 'flex-row' : 'flex-row-reverse'}`}>
                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shrink-0 ${m.role === 'assistant' ? 'bg-accent-cyan/10 text-accent-cyan' : 'bg-accent-purple/10 text-accent-purple'}`}>
                                   {m.role === 'assistant' ? <Zap size={20} /> : <Activity size={20} />}
                                </div>
                                <div className={`glass p-4 md:p-6 rounded-3xl max-w-[85%] md:max-w-[75%] border border-accent-cyan/10 ${m.role === 'assistant' ? 'rounded-tl-none' : 'rounded-tr-none border-accent-purple/20'}`}>
                                   <p className="text-sm font-medium leading-relaxed">{m.content}</p>
                                </div>
                             </div>
                           ))}
                        </div>
                        <div className="p-4 md:p-8 bg-black/10 border-t border-accent-cyan/10">
                           <div className="glass rounded-2xl nm-inset p-2 flex items-center gap-4">
                              <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                placeholder="Inject command..." className="flex-1 bg-transparent border-none outline-none text-sm font-black px-4" />
                              <button onClick={handleSendMessage} className="h-10 px-6 md:px-8 rounded-xl bg-accent-cyan text-background font-black uppercase text-[10px] tracking-widest shadow-lg">Execute</button>
                           </div>
                        </div>
                     </CyberPanel>
                  </div>
                </motion.div>
              )}

              {activeTab === "tools" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
                  <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-4xl font-black text-accent-cyan tracking-tighter uppercase">THE ARMORY</h2>
                      <p className="text-text/50 font-mono text-sm">Active scanning & exploitation modules</p>
                    </div>
                    <div className="flex bg-background p-1 rounded-xl border border-accent-cyan/10 w-full md:w-auto">
                      {['ALL', 'WEB', 'NET', 'EXPLOIT'].map(cat => (
                        <button key={cat} className={`flex-1 px-6 py-2 rounded-lg text-xs font-black tracking-widest ${cat === 'ALL' ? 'bg-accent-cyan text-background' : 'text-text/40'}`}>{cat}</button>
                      ))}
                    </div>
                  </header>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                    {tools.map(tool => <ToolCard key={tool} name={tool} />)}
                  </div>
                </motion.div>
              )}

              {activeTab === "vulnerabilities" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-8">
                  <h2 className="text-4xl font-black text-accent-cyan tracking-tighter uppercase">INCIDENT ARCHIVE</h2>
                  <div className="glass overflow-x-auto rounded-2xl border border-accent-cyan/10">
                    <table className="w-full text-left font-mono text-sm min-w-[700px]">
                      <thead className="bg-accent-cyan/10 border-b border-accent-cyan/20">
                        <tr>
                          {["Ref ID", "Vulnerability", "Severity", "Discovery", "Action"].map(h => (
                            <th key={h} className="p-4 uppercase tracking-[0.2em] text-[10px] font-black text-accent-cyan">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-accent-cyan/10">
                        {vulnerabilities.map(v => (
                          <tr key={v.id} className="hover:bg-accent-cyan/5 transition-colors">
                            <td className="p-5 font-black text-accent-cyan">{v.id}</td>
                            <td className="p-5 font-bold uppercase">{v.name}</td>
                            <td className="p-5">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest ${v.severity === 'Critical' ? 'bg-accent-pink/20 text-accent-pink border border-accent-pink/30' : 'bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30'}`}>
                                {v.severity.toUpperCase()}
                              </span>
                            </td>
                            <td className="p-5 text-text/40 text-[11px]">{v.discovery_date}</td>
                            <td className="p-5"><button className="px-5 py-2 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan text-[10px] font-black hover:bg-accent-cyan hover:text-background transition-all uppercase tracking-widest">Replay</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {activeTab === "webshell" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col gap-8">
                  <header>
                    <h2 className="text-4xl font-black text-accent-cyan tracking-tighter uppercase">{t("webshell")}</h2>
                    <p className="text-text/50 font-mono text-sm">Remote persistent execution nodes</p>
                  </header>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
                    <div className="lg:col-span-1 space-y-8 overflow-y-auto no-scrollbar pb-10">
                      <CyberPanel title="ACTIVE NODES" icon={<Database size={18} />}>
                        <div className="space-y-4">
                          {webshells.map(ws => (
                            <div key={ws.id} className="p-4 rounded-xl border border-accent-cyan/10 bg-accent-cyan/5 hover:border-accent-cyan/30 transition-all cursor-pointer">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] font-black uppercase text-accent-cyan">{ws.shell_type}</span>
                                <Activity size={12} className="text-neon-green" />
                              </div>
                              <div className="text-sm font-bold truncate">{ws.name}</div>
                              <div className="text-[9px] font-mono opacity-40 mt-1 truncate">{ws.url}</div>
                            </div>
                          ))}
                          <button className="w-full py-4 rounded-xl border-2 border-dashed border-accent-cyan/20 text-accent-cyan/50 font-black text-[10px] uppercase tracking-widest hover:border-accent-cyan/40 hover:text-accent-cyan transition-all">
                            + DEPLOY NEW SHELL
                          </button>
                        </div>
                      </CyberPanel>
                    </div>

                    <div className="lg:col-span-2 flex flex-col gap-8 min-h-[500px]">
                      <CyberPanel title="COMMAND INTERFACE" icon={<Terminal size={18} />} className="flex-1 p-0">
                         <div className="bg-black/40 flex-1 p-6 font-mono text-xs overflow-y-auto no-scrollbar">
                            <div className="text-neon-green mb-2">[CODEX-SYSTEM] AUTHENTICATED AS ROOT@REMOTE_NODE</div>
                            <div className="text-text/60 mb-8">Type 'help' for tactical instructions.</div>
                            
                            <div className="flex gap-2 mb-4">
                              <span className="text-accent-cyan">root@codex:~#</span>
                              <span className="text-text animate-pulse">_</span>
                            </div>
                         </div>
                         <div className="p-6 bg-black/20 border-t border-accent-cyan/10">
                            <div className="flex gap-4">
                               <input placeholder="Enter remote command..." className="flex-1 bg-transparent border-none outline-none font-mono text-xs text-accent-cyan" />
                               <button className="px-6 py-2 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan font-black text-[10px] uppercase">Send</button>
                            </div>
                         </div>
                      </CyberPanel>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "settings" && config && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto w-full space-y-10 py-10">
                  <header className="flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                      <h2 className="text-4xl font-black text-accent-cyan tracking-tighter uppercase">{t("platform_config")}</h2>
                      <p className="text-text/50 font-mono text-sm">Neutral engine synchronization</p>
                    </div>
                    <motion.button whileHover={{ scale: 1.05 }} onClick={saveConfig} disabled={isSaving} className="w-full md:w-auto px-10 py-4 rounded-xl bg-accent-cyan text-background font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-accent-cyan/20">
                      {isSaving ? "Syncing..." : t("commit_changes")}
                    </motion.button>
                  </header>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <CyberPanel title={t("neural_engine")} icon={<Cpu />}>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-black text-text/40 tracking-widest">OpenAI Key</label>
                          <input type="password" value={config.openai?.api_key || ""} onChange={(e) => setConfig({...config, openai: {...config.openai, api_key: e.target.value}})} className="w-full p-4 rounded-xl bg-background border border-accent-cyan/10 font-mono text-xs focus:border-accent-cyan outline-none" placeholder="sk-..." />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-black text-text/40 tracking-widest">Target Model</label>
                          <select value={config.openai?.model || ""} onChange={(e) => setConfig({...config, openai: {...config.openai, model: e.target.value}})} className="w-full p-4 rounded-xl bg-background border border-accent-cyan/10 font-mono text-xs focus:border-accent-cyan outline-none appearance-none">
                            <option value="gpt-4-turbo">GPT-4 Turbo (Tactical)</option>
                            <option value="gpt-4o">GPT-4o (Balanced)</option>
                            <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                          </select>
                        </div>
                      </div>
                    </CyberPanel>
                    <CyberPanel title={t("operations")} icon={<Monitor />}>
                      <div className="space-y-6">
                        <div className="flex gap-4">
                          <div className="flex-1 space-y-2">
                            <label className="text-[10px] uppercase font-black text-text/40 tracking-widest">Core Host</label>
                            <input value={config.server?.host || ""} onChange={(e) => setConfig({...config, server: {...config.server, host: e.target.value}})} className="w-full p-4 rounded-xl bg-background border border-accent-cyan/10 font-mono text-xs" />
                          </div>
                          <div className="w-32 space-y-2">
                            <label className="text-[10px] uppercase font-black text-text/40 tracking-widest">Port</label>
                            <input type="number" value={config.server?.port || 8082} onChange={(e) => setConfig({...config, server: {...config.server, port: parseInt(e.target.value)}})} className="w-full p-4 rounded-xl bg-background border border-accent-cyan/10 font-mono text-xs" />
                          </div>
                        </div>
                        <div className="p-4 rounded-xl bg-accent-cyan/5 border border-accent-cyan/10 flex items-center gap-4">
                           <Radar size={16} className="text-accent-cyan" />
                           <p className="text-[10px] font-black uppercase text-accent-cyan tracking-widest">MCP Core Federated</p>
                        </div>
                      </div>
                    </CyberPanel>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
      
      {/* Decorative Orbs & Grid Overlays */}
      <div className="fixed inset-0 pointer-events-none grid-overlay opacity-20" />
      <div className="fixed top-0 right-0 w-[600px] h-[600px] bg-accent-cyan/[0.05] blur-[140px] pointer-events-none -mr-48 -mt-48" />
      <div className="fixed bottom-0 left-0 w-[600px] h-[600px] bg-accent-purple/[0.05] blur-[140px] pointer-events-none -ml-48 -mb-48" />
    </div>
  );
}
