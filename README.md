# PinpointDoc

**AI-powered document assistant using Retrieval-Augmented Generation (RAG).**

PinpointDoc is a full-stack AI document assistant that allows users to upload documents, organize them into conversations, and ask questions about their content. Instead of relying solely on a language model's general knowledge, PinpointDoc retrieves relevant information from uploaded documents and uses it to generate context-aware answers with source citations.

## Features

- **Document Upload:** Upload PDF, DOCX, and TXT files (up to 25 MB per file).
- **Document Processing:** Extract text, split content into token-based chunks, and generate vector embeddings.
- **AI-Powered Conversations:** Ask questions about uploaded documents using natural language.
- **Retrieval-Augmented Generation (RAG):** Retrieve relevant document chunks using semantic similarity search.
- **Multi-Document Conversations:** Attach multiple documents to a conversation and retrieve information across them.
- **Source Citations:** Display document references and page numbers to help users trace generated answers back to their sources.
- **Conversation History:** Keep conversations organized and continue previous discussions.
- **Authentication:** Secure user authentication powered by Supabase.
- **Private Document Storage:** Store uploaded documents in private Supabase Storage.
- **Responsive Interface:** Modern interface with light and dark themes.

## Technology Stack

| Category                     | Technologies               |
| ---------------------------- | -------------------------- |
| Frontend                     | Next.js, React, TypeScript |
| Styling                      | Tailwind CSS               |
| Authentication               | Supabase Auth              |
| Database                     | Supabase PostgreSQL        |
| Vector Search                | pgvector                   |
| File Storage                 | Supabase Storage           |
| Text Extraction              | PDF.js, Mammoth            |
| Tokenization                 | Hugging Face Tokenizers    |
| Embeddings                   | Qwen3 Embedding 0.6B       |
| AI Generation                | GLM-4.7-Flash              |
| Local AI Runtime             | Ollama                     |
| Production AI Infrastructure | Cloudflare Workers AI      |
| Deployment                   | Vercel                     |

## Architecture

PinpointDoc uses a Retrieval-Augmented Generation pipeline to ground AI-generated responses in the user's uploaded documents.

### Document Processing Pipeline

1. **Upload:** The user uploads a document through the application.
2. **Storage:** The original file is stored in a private Supabase Storage bucket.
3. **Text Extraction:** Text is extracted from PDF, DOCX, or TXT files.
4. **Tokenization and Chunking:** Extracted text is divided into approximately 500-token chunks with a 50-token overlap.
5. **Embedding Generation:** Each chunk is converted into a 1,024-dimensional vector using Qwen3 Embedding 0.6B.
6. **Database Storage:** Document chunks and their embeddings are stored in Supabase PostgreSQL using pgvector.

### Question Answering Pipeline

1. **User Query:** The user submits a question within a conversation.
2. **Query Embedding:** The question is converted into a vector embedding.
3. **Semantic Retrieval:** Supabase performs similarity search to retrieve the most relevant document chunks.
4. **Context Construction:** Retrieved content is combined with conversation history and the user's question.
5. **Answer Generation:** The language model generates an answer based on the retrieved context.
6. **Source Attribution:** Relevant document references and page numbers are stored and displayed alongside the answer.

### Infrastructure

- **Development:** Ollama runs the embedding and language models locally.
- **Production:** Cloudflare Workers AI provides embedding generation and language model inference.
- **Application Hosting:** Next.js is deployed on Vercel.
- **Backend Services:** Supabase handles authentication, database operations, vector storage, and document storage.

## Getting Started

### Prerequisites

Before running the project locally, make sure you have:

- Node.js
- npm
- A Supabase project
- Ollama installed locally
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Moulouk321/pintpoint_doc.git
cd YOUR_REPOSITORY
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

OLLAMA_BASE_URL=http://localhost:11434

CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
CLOUDFLARE_API_TOKEN=your_cloudflare_api_token
```

The Cloudflare variables are optional for local development. When both are configured, the application uses Cloudflare Workers AI instead of the local Ollama generation and embedding providers.

**Never commit `.env.local` or expose private API tokens.**

### 4. Configure Ollama

Pull the required local models:

```bash
ollama pull qwen3:8b
ollama pull qwen3-embedding:0.6b
```

Make sure Ollama is running before starting the application.

### 5. Configure the Tokenizer

Place the Qwen tokenizer files in the following directory:

```text
models/
└── qwen-tokenizer/
    ├── tokenizer.json
    └── tokenizer_config.json
```

These files are used for token-based document chunking.

### 6. Configure Supabase

Configure your Supabase project with the required database tables, relationships, Row Level Security (RLS) policies, private document storage bucket, and pgvector extension.

The application uses Supabase for authentication, document metadata, extracted content, document chunks, vector embeddings, conversations, messages, and document-to-conversation relationships.

### 7. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## AI Models

| Model                | Purpose                       |
| -------------------- | ----------------------------- |
| Qwen3 Embedding 0.6B | Document and query embeddings |
| Qwen3 8B             | Local answer generation       |
| GLM-4.7-Flash        | Production answer generation  |

The production embedding and generation services are powered by Cloudflare Workers AI.

## Limitations

- Scanned PDFs and image-only documents are not currently supported because OCR processing has not been implemented.
- Document retrieval is restricted to documents attached to the active conversation.
- AI-generated answers depend on the quality of extracted text and retrieved context.

## Deployment

The production application is hosted on Vercel.

Production services:

- **Frontend and API:** Vercel
- **Authentication, Database, and Storage:** Supabase
- **Embeddings and AI Inference:** Cloudflare Workers AI

## Project Purpose

PinpointDoc was developed as a practical exploration of full-stack development and modern AI application architecture.

The project focuses on implementing a complete RAG workflow, integrating vector databases, working with embedding models, managing document processing pipelines, and deploying AI-powered applications using cloud infrastructure.
