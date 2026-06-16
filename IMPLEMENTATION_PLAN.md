# CLINICIAN_LENS_MVP_IMPLEMENTATION_PLAN.md

## Goal

Build a working MVP for an Australian specialist to validate that AI can reduce patient document review time by at least 50%.

Optimize for:
- Speed of development
- Usability
- Clinical validation

Do NOT optimize for:
- Production infrastructure
- Scalability
- Enterprise architecture

---

## Out of Scope

Do NOT build:

- Authentication
- Registration
- User management
- Roles and permissions
- Billing
- Subscription management
- Database
- Long-term file storage
- Audit logs
- FHIR integration
- My Health Record integration
- Vector databases
- Embeddings
- RAG
- LangChain
- Background queues
- Microservices
- Docker
- CI/CD
- Linting
- Monitoring

The goal is a working product only.

---

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- TailwindCSS
- Zustand
- React PDF

### Backend
- Python
- FastAPI

### OCR
- AWS Textract

### AI
- OpenAI Responses API

---

## Project Structure

```text
clinician-lens/
├── frontend/
├── backend/
└── docs/
```

### Frontend Structure

```text
frontend/src/
├── components/
├── pages/
├── hooks/
├── services/
├── store/
├── types/
├── utils/
├── App.tsx
└── main.tsx
```

### Backend Structure

```text
backend/app/
├── main.py
├── routers/
├── services/
├── schemas/
└── utils/
```

---

## Implementation Plan

### Phase 1 - Project Setup

Objective: Create frontend and backend foundations.

Tasks:
- Create Vite React TypeScript app
- Configure Tailwind
- Configure Zustand
- Configure React PDF
- Create FastAPI app
- Create health endpoint
- Create process endpoint

Endpoints:
- GET /health
- POST /process-documents

Success Criteria:
Application runs locally.

---

### Phase 2 - File Upload

Requirements:
- PDF
- PNG
- JPEG
- TIFF
- Multi-file upload
- Drag and drop
- Upload progress
- No persistence

Success Criteria:
User can upload one or more documents.

---

### Phase 3 - OCR Integration

Flow:
Upload
→ AWS Textract
→ OCR Text

Response:
- pageNumber
- text
- confidence

Ignore coordinates initially.

Success Criteria:
PDF and images return extracted text.

---

### Phase 4 - AI Extraction

Flow:
OCR Text
→ OpenAI
→ PatientSummary

Schema:

```ts
interface PatientSummary {
  reasonForReferral: string | null;
  allergies: string[];
  medications: string[];
  medicalHistory: string[];
  socialHistory: string[];
  timeline: string[];
  unresolvedText: string[];
}
```

Rules:
- Extract explicit facts only
- Never diagnose
- Never recommend treatment
- Never hallucinate

---

### Phase 5 - Summary Workspace

Layout:

```text
---------------------------------
Summary        | PDF Viewer
---------------------------------
```

Width:
- Left: 40%
- Right: 60%

Sections:
- Reason for Referral
- Allergies
- Medications
- Medical History
- Social History
- Timeline
- Unresolved Text

---

### Phase 6 - PDF Viewer

Requirements:
- Page navigation
- Zoom controls
- Search support

Interaction:
Click summary item → Navigate to page.

Do not implement highlighting yet.

---

### Phase 7 - Export

Features:
- Copy Summary
- Download Markdown

---

## Recommended Build Order

Day 1:
- Frontend setup
- Backend setup
- Health endpoint
- Process endpoint

Day 2:
- Multi-file upload
- Drag and drop
- Backend file handling
- Upload progress

Day 3:
- AWS Textract integration
- OCR response model

Day 4:
- OpenAI integration
- PatientSummary schema
- Summary UI

Day 5:
- React PDF integration
- Split-screen workspace
- Page navigation

Day 6:
- Copy summary
- Markdown export
- Error handling

---

## Codex Execution Order

1. Project Setup
2. Upload Flow
3. OCR Integration
4. AI Extraction
5. Summary Workspace
6. PDF Viewer
7. Export

Never implement authentication, database, Docker, testing, CI/CD, or production concerns during MVP development.

---

## Definition of Done

The MVP is complete when:

1. Specialist can upload patient documents.
2. OCR extracts document text.
3. AI generates structured summaries.
4. Summary and PDF viewer work together.
5. Summary can be copied/exported.
6. No login is required.
7. No patient data is permanently stored.
8. A specialist can use the application with real patient packs for evaluation.
