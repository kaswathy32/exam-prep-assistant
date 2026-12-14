# Exam Prep Assistant
An AI assistant for a tuition center.

## Project Architecture

The following diagram illustrates how the Supervisor Agent routes user requests to specialized agents.

![Architecture](documents/architecture.webp.png)

## Known limits / future work

- Scanned PDFs (images) are not supported (no OCR).
- Faithfulness and hallucination scoring with a judge model.
- General agent is restricted to study topics; current-fact questions are refused.
