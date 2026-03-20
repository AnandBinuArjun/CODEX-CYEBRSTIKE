# CODEX CYEBRSTIKE ⚡️

<div align="center">
  <img src="https://img.shields.io/badge/Version-0.1.5--Alpha-cyan?style=for-the-badge&logo=rocket" />
  <img src="https://img.shields.io/badge/Language-Go%20%7C%20React-blue?style=for-the-badge&logo=go" />
  <img src="https://img.shields.io/badge/UI-Aura%20Neon-purple?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Protocol-MCP%20Native-green?style=for-the-badge" />
</div>

---

## 🛡️ Overview

**CODEX CYEBRSTIKE** is a high-performance, AI-native security orchestration platform designed for modern Red Teams and Security Operations Centers (SOC). It bridges the gap between deep-reasoning AI models and enterprise-grade security tools (Nmap, Sqlmap, Nuclei) via a seamless Model Context Protocol (MCP) integration.

With a **Glassmorphic Cyber-Aesthetic**, the platform provides a tactical command center for automated reconnaissance, vulnerability management, and real-time incident tracking.

---

## ✨ Key Features

- **🧠 Neural Orchestration Engine**: Context-aware AI agents that intelligently select and execute security tools based on target behavior.
- **🛡️ 100+ Prebuilt Tac-Stacks**: Direct integration with industry-standard tools via YAML-based modular recipes.
- **🌐 Multilingual Command Core**: Full support for English, Spanish, and French tactical interfaces.
- **💻 WebShell Core**: Managed post-exploitation terminal with encrypted communications and virtual file system.
- **📱 Responsive Aura UI**: Premium neumorphic design optimized for both 4K command centers and mobile field operations.
- **🔌 Native MCP Support**: Connect your security toolset directly to AI IDEs like Cursor or Claude-Code.

---

## 🖥️ User Interface Preview

### 📊 Tactical Dashboard

The primary command view featuring live telemetry, active node tracking, and an operational mesh graph.
![Dashboard Preview](./screenshots/click_feedback_1773969602765.png)

### 💻 WebShell Management

Remote persistent execution nodes with managed terminal interface.
![WebShell Preview](./screenshots/click_feedback_1773969918012.png)

### 📱 Mobile Field Access

Optimized mobile interface with tactical drawer navigation and glassmorphic overlays.
![Mobile View](./screenshots/click_feedback_1773969722915.png)

### ⚙️ System Configuration

Deep-engine synchronization for AI model selection and API key management.
![Settings Preview](./screenshots/click_feedback_1773969680291.png)

---

## 🎬 Demo Video Preview
*(Click the icon below to view the tactical operation walkthrough)*

[![Tactical Workflow Demo](https://img.shields.io/badge/Watch-Tactical_Demo-FF0000?style=for-the-badge&logo=youtube)](./screenshots/full_feature_validation_codex_v5_1773969575856.webp)

---

## 🏗️ Architecture Flow

```mermaid
sequenceDiagram
    participant User as 👤 Operator
    participant UI as 🖥️ Aura Frontend (React)
    participant Core as ⚙️ Codex Go Server
    participant AI as 🧠 Neural Engine (Viper)
    participant Tools as 🛠️ Armory (CLI Tools)

    User->>UI: Input Tactical Command
    UI->>Core: Forward Instruction (API/MCP)
    Core->>AI: Reason over TTPs
    AI-->>Core: Tool Selection (Nmap/Nuclei)
    Core->>Tools: Execute Local Binary
    Tools-->>Core: Scan Results
    Core->>UI: Stream Real-time Telemetry
    UI->>User: Update Operational Mesh
```

---

## 📂 Project Structure

```bash
CODEX CYEBRSTIKE/
├── cmd/                 # Core server & tactical entrypoints
├── internal/            # Deep-logic handler, DB, and engine modules
├── frontend/            # React + Vite + Tailwind + Framer Motion
├── tools/               # YAML recipes for 100+ security tools
├── roles/               # Agent personality YAMLs (17+ tactical roles)
├── config.yaml          # Global tactical configuration
└── run.sh               # System launch script
```

---

## 🛠️ Module Deep Dive

### 🧠 Orchestration Engine

The heart of CODEX CYEBRSTIKE. It uses LLMs (GPT-4 Turbo/Claude 3.5) to parse natural language queries into executable security TTPs (Tactics, Techniques, and Procedures). It doesn't just chat; it *operates*.

### ⚔️ The Armory

A collection of 100+ security tool definitions. Each tool is defined in a YAML manifest, allowing the AI to understand the tool's usage, flags, and expected output format.

- **Network**: Nmap, Masscan, ZMap
- **Web**: Nuclei, Sqlmap, Nikto, Dirsearch
- **Exploit**: Metasploit, Hydra, Beef

### 💻 WebShell Core
A secure, managed environment for remote operations. It provides a real-time terminal interface to compromised or managed nodes, supporting multiple shell types (PHP, Python, Bash) and persistent encrypted connections.

### ⚙️ System Configuration
A unified settings dashboard to manage neural engine parameters, API keys, server ports, and MCP federation status. Changes are synchronized in real-time with the Go backend.

---

## 🤖 Tactical Role System

CODEX CYEBRSTIKE utilizes a modular Role System (`/roles`) to define the "personality" and expertise of the neural engine.

- **Red Team Lead**: Focused on stealth and persistence.
- **Web Researcher**: Specialized in OWASP Top 10 and API security.
- **Network Analyst**: Expertise in packet inspection and lateral movement.
- **Forensic Expert**: Targeted towards post-incident analysis and artifact recovery.

---

## ⚙️ Configuration System

The `config.yaml` file controls the core behavior of the platform:

```yaml
server:
  host: "0.0.0.0"     # Listen on all interfaces
  port: 8082          # Default tactical port

openai:
  api_key: "sk-..."   # Your neural engine key
  model: "gpt-4-turbo" # Default tactical model

security:
  mcp_enabled: true   # Enable Model Context Protocol
  tls_enabled: true   # Enable secure communications
```

---

## 🌍 Multi-Language Core

The platform features a native i18n implementation for international operations:

- **English (EN)**: Global standard tactical labels.
- **Spanish (ES)**: "Red Táctica" and "Orquestación" support.
- **French (FR)**: "Grille Tactique" and "Configuration" support.

## 🗺️ Operational Roadmap

- [ ] **v0.2.0**: Integration with local LLMs (Ollama/vLLM) for air-gapped operations.
- [ ] **v0.2.5**: Dynamic Visualization of 3D Attack Surfaces using Three.js.
- [ ] **v0.3.0**: Native Mobile App for tactical field telemetry.
- [ ] **v0.4.0**: Distributed Node Mesh for federated scanning.

---

## 🚀 Installation & Setup

### 1. Requirements

- **Go 1.21+**
- **Node.js 18+**
- **VPC / Local Environment** with security tools installed (Nmap, etc.)

### 2. Implementation

```bash

```bash
# Clone the tactical node
git clone https://github.com/ANAND-BINU-ARJUN/CODEX-CYEBRSTIKE.git
cd CODEX-CYEBRSTIKE

# Configure Neural Engine
cp config.example.yaml config.yaml 
# Edit config.yaml and add your AI API Keys

# Launch System
chmod +x run.sh
./run.sh
```

---

## 🛡️ Safety & Disclaimer
This project is created for **Authorized Security Testing and Educational Purposes only**. Use of this tool against targets without prior written consent is illegal. 

---

**Developed & Orchestrated by**: [Anand Binu Arjun](https://github.com/ANAND-BINU-ARJUN)
**Platform Identity**: CODEX CYEBRSTIKE v0.1.5
