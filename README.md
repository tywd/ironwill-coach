# IronWill Coach (AI 时间管理教官)

## 📖 项目简介
IronWill Coach 是一个基于大语言模型的 AI 原生应用 (AI Native App)。
它不同于传统的 To-Do List 工具，它扮演一位“毒舌且严厉”的时间管理教官。它利用“微习惯”和“番茄工作法”理论，将用户的宏大任务强制拆解为 2 分钟内可执行的微动作，帮助用户克服拖延症。

## 🛠️ 技术栈 (Tech Stack)
*   **Prompt Engineering**: System Prompt + RAG (基于 Dify 平台编排)
*   **LLM Model**: DeepSeek-V3 / Moonshot (通过 API 调用)
*   **Backend Service**: Next.js API Routes (Serverless Functions)
*   **Frontend**: React, Tailwind CSS (Mobile First Design)
*   **Deployment**: Vercel

## ✨ 核心功能
1.  **任务极简拆解**: 自动将复杂意图转化为微小行动指令。
2.  **情绪监督**: 针对“不想做”、“不会做”等情绪进行激将法或引导。
3.  **零负担交互**: 提供快捷回复按钮，降低用户输入成本。

## 🚀 如何运行
1.  Clone 项目
2.  配置 `.env.local` (DIFY_API_KEY, DIFY_API_URL)
3.  `pnpm install`
4.  `pnpm run dev`