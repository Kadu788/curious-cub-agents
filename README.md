Curious Cub Agents

A suite of AI-powered marketing agents built in React for the Curious Cub brand — a premium natural scalp serum rooted in ayurvedic ingredients.

What it does

Each agent tackles a specific marketing challenge using the Anthropic Claude API:

AgentPurposeContrast AgentAnalyses your niche and gives you the polar opposite positioning strategyAdditional agentsBrand voice, content, and audience strategy tools

Agents are brand-aware — they factor in Curious Cub's product, audience, tone, and positioning with every output.

Tech Stack


React (hooks)
Anthropic Claude API (claude-sonnet-4-6)
Tailwind CSS


Getting Started


Clone the repo


bash   git clone https://github.com/Kadu788/curious-cub-agents.git
   cd curious-cub-agents


Install dependencies


bash   npm install


bash   # Create a .env file
   VITE_ANTHROPIC_API_KEY=your_key_here


Run the dev server


bash   npm run dev

File


curious-cub-agents.jsx — all agents in a single React component


Built by

Haris — github.com/Kadu788
