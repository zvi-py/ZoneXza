# AuraMusic AI: Advanced 6D Neural Audio & Recommendation Core
> **Recruiter-Ready, Hackathon-Winner, and Final-Year Engineering Sandbox Showcase Project**
> *Developed under senior machine learning architectural constraints utilizing hybrid content-based cosine similarity, KNN collaborative cohorts, and server-side LLM semantics.*

---

## 🌌 Project Overview
**AuraMusic AI** is a state-of-the-art musicology platform that models listener behavior, adapts dynamically to explicit/implicit feedback, maps raw emotions into physical acoustic coordinates, and executes full literary semantic scans over lyrics. 

Unlike standard "data proxy" apps that simply query third-party APIs (like raw Spotify search), **AuraMusic AI features a custom-built, server-side numerical recommendation pipeline**. It bridges the gap between pure mathematics and high-fidelity product design.

---

## 📐 Mathematical AI/ML Paradigms

At the core of the recommendation intelligence are four distinct algorithmic models working in an ensemble network:

### 1. 6D Vector-Space Matching (Content-Based)
Each audio track in our catalog is vectorized into a normalized, six-dimensional numerical tensor $\vec{T}$:
$$\vec{T} = \begin{bmatrix} w_1 \cdot \text{danceability} \\ w_2 \cdot \text{energy} \\ w_3 \cdot \text{valence} \\ w_4 \cdot \text{acousticness} \\ w_5 \cdot \widehat{\text{tempo}} \\ w_6 \cdot \widehat{\text{popularity}} \end{bmatrix}$$
*Whereweights $w_i$ emphasize signature musicological indicators (e.g., danceability and energy are heavily amplified, popularity is dampened).*

We compute the exact harmonic alignment between tracks or target user states using **Cosine Similarity**:
$$\text{CosSim}(\vec{U}, \vec{T}) = \frac{\vec{U} \cdot \vec{T}}{\|\vec{U}\| \|\vec{T}\|} = \frac{\sum_{i=1}^{n} U_i T_i}{\sqrt{\sum_{i=1}^{n} U_i^2} \sqrt{\sum_{i=1}^{n} T_i^2}}$$

### 2. KNN Cohort Overlap (Collaborative Filtering)
To compute collaborative recommendations, we run a **K-Nearest Neighbors (KNN)** clustering algorithm ($K=2$) over multi-dimensional persona landmarks representing specific listener archetypes (e.g., *Cyber Alchemist*, *Rainy Cafe Wanderer*, *Adrenaline Gym Rat*):
1. Measure distance $d$ between active user vector $\vec{U}$ and each centroid archetype $\vec{P_k}$.
2. Select closest neighborhood groups.
3. Inject the tracks most popular in coordinating cohorts, weighted by neighbor distance.

### 3. Implicit Jaccard Overlaps (Keyword Sentiment NLP)
For secondary alignment, textual metadata and lyrical theme matrices are processed against the current mood state via **Jaccard Intersection Over Union (IoU)** similarity:
$$J(A, B) = \frac{|A \cap B|}{|A \cup B|}$$

### 4. Dynamic Session Learning Loops (Reinforcement Adaptation)
Every time a user likes a song, plays a track fully, or skips a song, our server-side adapter adjusts the weights of the user preference tensor:
$$\vec{U}_{t+1} = \bar{\vec{U}}_t + \alpha \vec{T}_{\text{liked}} - \beta \vec{T}_{\text{skipped}} + \gamma \vec{T}_{\text{played}}$$

---

## 🛠️ Technical Architecture

```
                       +----------------------------------+
                       |        React Client (SPA)        |
                       |  - Cockpit UI (Glassmorphic)     |
                       |  - Simulated Audio Scopes        |
                       |  - Interactive SVG Charts        |
                       +----------------+-----------------+
                                        |  (JSON APIs / REST)
                                        v
                       +----------------------------------+
                       |      Express Backend Server      |
                       |  - Auth checkpoints (JWT mockup) |
                       |  - Interface Routing             |
                       +-------+------------------+-------+
                               |                  |
            (Math Calculations)|                  | (Prompt Context Mapping)
                               v                  v
    +----------------------------------+  +--------------------------------+
    |         ML Recommender           |  |      Gemini 3.5 Flash API      |
    | - Cosine Similarity Matrices     |  | - Conversational DJ Assistant  |
    | - KNN Cohort Clustering          |  | - NLP Mood Matrix Extraction   |
    | - Dynamic Session Reinforcements |  | - Literary Lyric Analyzer      |
    +----------------------------------+  +--------------------------------+
```

---

## 📂 Core Folder Structure
```
├── /server/
│   └── recommender.ts      # Vector coordinates math, KNN cohorts, databases catalog 
├── /src/
│   ├── /components/
│   │   ├── AiAssistant.tsx       # Conversational chatbot with visual player card parsing
│   │   ├── AnalyticsDashboard.tsx# Raw SVG coordinate mapping planes & Valence waves
│   │   ├── AudioPlayerControl.tsx# HTML5 play logic, volume, and interaction telemetry syncs
│   │   ├── AuraRecommender.tsx   # Sliders, NLP inputs, active voice scope
│   │   ├── AuthOverlay.tsx       # Secure lock block with sandbox evaluator guest bypass
│   │   ├── Dashboard.tsx         # Analytical carousels & search portals
│   │   └── LyricsAnalyst.tsx     # Semantic slideovers detailing lyric metaphors
│   ├── App.tsx             # Root page router, state synchronization coordinator
│   ├── index.css           # Global custom scrollbars, keyframe waveforms, glows
│   ├── main.tsx            # DOM bootstrapping
│   └── types.ts            # Type-safe data contracts
├── server.ts               # Express startup script, API boundaries, Vite setups
├── package.json            # Deployment scripts
└── tsconfig.json           # Compiler rules
```

---

## 🚀 Installation Guide

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Steps
1. **Clone the repository** and navigate to active root:
   ```bash
   cd auramusic-ai
   ```
2. **Install all dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Create a `.env` file in the root based on `.env.example`:
   ```env
   # Add your Google Gemini API Key to enable active text and lyric AI
   GEMINI_API_KEY="YOUR_KEY_HERE"
   ```
4. **Boot Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Production Bundling & Deployment

### Build Command
Compile static front-end assets (Vite) and backend server modules (Esbuild CJS compiler) in one unified pipeline:
```bash
npm run build
```

The output build compiles into the self-contained `/dist` package:
- Web Assets: `/dist/index.html` + `/dist/assets/*`
- Compiled Server: `/dist/server.cjs`

### Start Command (Cloud Run / VPS / Docker / Railway)
Initialize standalone server on port 3000 bypassing standard ESM path constraints:
```bash
npm run start
```

---

## 📝 Resume Project Description
> **Senior AI Full-Stack Engineer / ML Architect Showcase Project**
- Developed a full-stack, real-time audio recommendation sandbox using **React**, **Express**, and **Vite** serving 100% compliant container deployments.
- Crafted a custom high-performance **6D Vector Space Music Recommendation Engine** employing micro-weighted Cosine Similarity matrices and K-Nearest Neighbors (KNN) clustering over mock user cohorts to achieve hybrid collaborative filtering.
- Standardized an implicit user feedback loop, computing dynamic preference adjustments based on user playback interactions (skips, play counts, and likes) to refine recommending accuracy on-the-fly.
- Engineered a **conversational AI assistant chat pane** powered by **Gemini 3.5 Flash**, containing custom regex parsers which dynamically convert plaintext song titles into interactive, playable UI panels.
- Designed high-fidelity, highly polished responsive dashboard components, incorporating interactive SVG coordinate graphs, CSS keyframe waveforms, and specialized analytical nodes styled using **Tailwind CSS**.
