# Exam Prep Assistant (Enterprise AI Knowledge & Task Assistant)

An AI assistant for a tuition center. Students ask Physics doubts, check progress and book doubt sessions. Teachers upload notes and approve bookings.

## Features
- **LLM:** Groq (openai/gpt-oss-120b) via LangChain.js
- **Structured output:** Zod schemas for input, output and tool arguments
- **RAG:** PDF/TXT upload, chunking, local embeddings, ChromaDB, answers with file and page sources
- **3 agents + Supervisor:** RAG, Tool and General agents, routed with LangGraph.js (with a fallback from RAG to General)
- **Tools:** getStudentProgress, bookDoubtSession (function calling)
- **MCP:** server with get_formulas and get_exam_notices, plus an MCP client
- **Guardrails:** prompt-injection guard, sensitive-text redaction, JWT login, role checks, student-ID lock in code, teacher approval for bookings
- **Evaluation:** Promptfoo, 10 tests (correctness, safety, speed)

## Architecture
![Architecture](docs/architecture.png)

## Database design
- **MongoDB:** users, progresses, bookings, documentrecords
- **ChromaDB:** physics_notes (chunks with source and page metadata)

## Run locally
1. Start ChromaDB: `chroma run --path ./chroma_data`
2. Create `server/.env` with GROQ_API_KEY, GROQ_MODEL, JWT_SECRET, MONGODB_URI, PORT
3. `cd server && npm install && node src/utils/seedUsers.js && node src/utils/seedProgress.js && npm start`
4. `cd client && npm install && npm run dev`

## Evaluation
`cd server/src/ai/evaluation && npx promptfoo@latest eval -j 1` (10/10 passed)

## Known limits / future work
- Scanned PDFs (images) are not supported (no OCR)
- Faithfulness and hallucination scoring with a judge model
- General Agent can answer non-study facts from model memory