# UniLaw Project Architecture and Detailed Design

## 1. Project Overview

**Product name:** UniLaw  
**Product type:** Full-stack legal services platform  
**Primary users:** Citizens/clients, lawyers, and platform administrators  
**Core objective:** Connect users with verified lawyers, support legal request management, provide secure case communication, and offer legal information assistance.

UniLaw is built with a modern web architecture using **Next.js App Router** for UI and routing, **Supabase** for authentication/database/storage/realtime, and a server-side API route for AI legal assistant responses.

---

## 2. Architecture Style and High-Level Working

### 2.1 Selected Architecture Pattern

The project follows a **layered, component-based web architecture** with:

1. **Presentation Layer**
	 - Next.js pages and reusable React components.
	 - Separate UX flows for public pages, user dashboard, lawyer dashboard, and admin portal.

2. **Client Application Layer**
	 - Context and custom hooks (`AuthContext`, `useRequests`, `useLawyers`, `useRequestChat`, `useReviews`) encapsulate state and business logic.

3. **Application and Security Layer**
	 - Next.js middleware enforces authentication and role-based route access.
	 - API route for AI chat broker (`/api/chat`).

4. **Data and Infrastructure Layer**
	 - Supabase Auth for sign-up/login/session.
	 - Supabase Postgres for relational domain data.
	 - Supabase Storage for profile photos and certificates.
	 - Supabase Realtime for case chat messages.

5. **External Service Integration Layer**
	 - Groq LLM API consumed from server-side route for legal assistant responses.

### 2.2 End-to-End Runtime Flow

At runtime, users interact with Next.js pages. Middleware validates access rights before protected pages are served. Frontend hooks invoke Supabase SDK calls to read/write domain data. For chat messages, Supabase Realtime streams incoming inserts. For AI assistant queries, the frontend sends conversation messages to `/api/chat`, which calls Groq securely using server environment variables.

### Figure 1: Architecture Diagram (Source: Author, original design)

```mermaid
flowchart TB
		U[Client User]
		L[Lawyer]
		A[Admin]

		subgraph FE[Next.js Frontend (App Router)]
				P1[Public Pages
				Home, Laws, Lawyers, Login, Signup]
				P2[User Dashboard
				Requests, Profile, Chat]
				P3[Lawyer Dashboard
				Requests, Profile, Chat]
				P4[Admin Portal
				Users, Lawyers, Requests, Reviews]
				C1[Shared Components
				Navbar, Sidebar, Forms, Cards]
				H1[Client Hooks and Context
				AuthContext, useRequests, useLawyers,
				useRequestChat, useReviews]
		end

		subgraph APP[Next.js Server Layer]
				M1[Route Middleware
				Auth and Role Guards]
				API1[/api/chat route
				AI Assistant Gateway]
				API2[/auth/confirm route
				OAuth session exchange]
		end

		subgraph SB[Supabase Platform]
				SA[Supabase Auth]
				DB[(PostgreSQL Tables)]
				ST[(Storage Bucket: legal-documents)]
				RT[Realtime Channels
				chat_messages inserts]
		end

		EX[Groq LLM API]

		U --> FE
		L --> FE
		A --> FE

		FE --> M1
		FE --> SA
		FE --> DB
		FE --> ST
		FE --> RT
		FE --> API1

		API1 --> EX
		API2 --> SA
		M1 --> SA
		M1 --> DB
```

---

## 3. Detailed Project Working

### 3.1 Authentication and Role-Oriented Navigation

1. User signs up (user/lawyer) or logs in.
2. Supabase Auth issues session.
3. `AuthContext` fetches current user and profile role.
4. Middleware validates whether route is allowed:
	 - Not logged in users are redirected from protected routes to login.
	 - Logged in users are redirected away from auth routes (`/login`, `/signup`) to their dashboard.
	 - Role mismatch is redirected to correct role home.
5. Client-side `useAuthGuard` acts as extra safety net for dynamic navigation.

### 3.2 Marketplace and Request Workflow

1. User browses lawyers with filters (city, minimum rating, fee, experience).
2. User opens lawyer profile and submits a legal request.
3. Request is stored with `pending` status.
4. Lawyer sees pending requests and can accept or reject.
5. If accepted, both parties get access to case chat room.
6. Lawyer can mark case `completed`, enabling valid review eligibility.

### 3.3 Chat and Collaboration Workflow

1. `useRequestChat(requestId)` validates request participation.
2. Chat room is created if absent (including race-condition handling).
3. Existing messages are loaded.
4. Realtime subscription listens for new message inserts.
5. Sender inserts message into `chat_messages`; all participants receive updates.

### 3.4 Review and Reputation Workflow

1. User can review lawyer only after completed request exists.
2. Review inserted into `reviews` table.
3. `recalculateRating(lawyerId)` recomputes average rating and total reviews.
4. `lawyer_details.rating` and `lawyer_details.total_reviews` are updated for ranking and display.

### 3.5 Admin Governance Workflow

Admin can:

1. Verify/unverify lawyers.
2. Monitor all users and verification states.
3. View/override request statuses.
4. View/delete problematic reviews.
5. Track global platform KPIs from dashboard counters.

### 3.6 AI Legal Assistant Workflow

1. Floating assistant collects user input.
2. Frontend posts conversation to `/api/chat`.
3. Server route adds UniLaw legal-scope system prompt.
4. Route calls Groq model and returns concise response.
5. UI renders response and keeps session in local chat window state.

---

## 4. Use Case Diagram and Use Case Specifications

### 4.1 Use Case Diagram

### Figure 2: Use Case Diagram (Source: Author, original design)

```mermaid
flowchart LR
		CU[Client User]
		LW[Lawyer]
		AD[Admin]
		AI[UniLaw AI Assistant]

		UC01((UC-01
		Register Account))
		UC02((UC-02
		Login))
		UC03((UC-03
		Manage Profile))
		UC04((UC-04
		Browse Laws Directory))
		UC05((UC-05
		Search and Filter Lawyers))
		UC06((UC-06
		Submit Legal Request))
		UC07((UC-07
		Update Request Status))
		UC08((UC-08
		Chat on Accepted Case))
		UC09((UC-09
		Submit Lawyer Review))
		UC10((UC-10
		Verify Lawyer Credentials))
		UC11((UC-11
		Manage Users))
		UC12((UC-12
		Audit Requests))
		UC13((UC-13
		Moderate Reviews))
		UC14((UC-14
		View Platform Analytics))
		UC15((UC-15
		Ask Legal AI Assistant))

		CU --> UC01
		CU --> UC02
		CU --> UC03
		CU --> UC04
		CU --> UC05
		CU --> UC06
		CU --> UC08
		CU --> UC09
		CU --> UC15

		LW --> UC01
		LW --> UC02
		LW --> UC03
		LW --> UC07
		LW --> UC08
		LW --> UC15

		AD --> UC02
		AD --> UC10
		AD --> UC11
		AD --> UC12
		AD --> UC13
		AD --> UC14

		AI --> UC15
```

### 4.2 Use Case Catalog

| Use Case ID | Use Case Name | Primary Actor(s) | Precondition | Postcondition |
|---|---|---|---|---|
| UC-01 | Register Account | Client, Lawyer | None | User account and profile created |
| UC-02 | Login | Client, Lawyer, Admin | Registered account exists | Authenticated session established |
| UC-03 | Manage Profile | Client, Lawyer | Logged in | Profile data updated |
| UC-04 | Browse Laws Directory | Client, Lawyer, Visitor | None | Laws viewed by category/search |
| UC-05 | Search and Filter Lawyers | Client | None | Filtered lawyer list shown |
| UC-06 | Submit Legal Request | Client | Logged in as user | New `pending` request created |
| UC-07 | Update Request Status | Lawyer | Request assigned to lawyer | Status changed to accepted/rejected/completed |
| UC-08 | Chat on Accepted Case | Client, Lawyer | Request accepted/completed | Message saved and delivered realtime |
| UC-09 | Submit Lawyer Review | Client | Completed case exists with lawyer | Review inserted and lawyer rating updated |
| UC-10 | Verify Lawyer Credentials | Admin | Lawyer has profile and certificate | Lawyer marked verified/unverified |
| UC-11 | Manage Users | Admin | Admin authenticated | User records searched/reviewed |
| UC-12 | Audit Requests | Admin | Admin authenticated | Request states reviewed/overridden |
| UC-13 | Moderate Reviews | Admin | Admin authenticated | Inappropriate review removed |
| UC-14 | View Platform Analytics | Admin | Admin authenticated | KPI counters and recent activity shown |
| UC-15 | Ask Legal AI Assistant | Client, Lawyer, Visitor | API configured | AI response returned in chat widget |

---

## 5. Class Diagram (Conceptual + Implementation-Oriented)

Although the codebase is JavaScript/React (mostly functional modules), the following conceptual classes represent the major logical units and persisted entities.

### Figure 3: Class Diagram (Source: Author, original design)

```mermaid
classDiagram
		class AuthContext {
			+user
			+profile
			+loading
			+fetchProfile(userId)
			+signOut()
		}

		class MiddlewareGuard {
			+updateSession(request)
			+redirect(path)
			+isUnder(routes)
		}

		class LawyerService {
			+useLawyers(filters)
			+fetchLawyers()
		}

		class RequestService {
			+useRequests()
			+fetchRequests()
			+updateRequestStatus(requestId, status)
			+submitRequest(userId, lawyerId, subject, description)
		}

		class ChatService {
			+useRequestChat(requestId)
			+loadChat()
			+sendMessage(text)
			+subscribeRealtime(roomId)
		}

		class ReviewService {
			+submitReview(lawyerId, rating, comment)
			+recalculateRating(lawyerId)
		}

		class AIChatService {
			+postMessages(messages)
			+callGroq(messages)
		}

		class AdminService {
			+loadUsers()
			+loadLawyers()
			+toggleVerify(lawyerId)
			+loadRequests()
			+updateRequestStatus(requestId, status)
			+loadReviews()
			+deleteReview(reviewId)
		}

		class Profile {
			+id
			+role
			+full_name
			+gender
			+photo_url
			+created_at
		}

		class UserDetails {
			+id
			+age
			+gmail_verified
			+phone_verified
			+aadhar_verified
		}

		class LawyerDetails {
			+id
			+certificate_url
			+experience
			+minimum_fee
			+location
			+description
			+verified
			+rating
			+total_reviews
		}

		class Request {
			+id
			+user_id
			+lawyer_id
			+subject
			+description
			+status
			+created_at
		}

		class Review {
			+id
			+user_id
			+lawyer_id
			+rating
			+comment
			+created_at
		}

		class ChatRoom {
			+id
			+request_id
			+user_id
			+lawyer_id
		}

		class ChatMessage {
			+id
			+room_id
			+request_id
			+sender_id
			+receiver_id
			+content
			+created_at
		}

		AuthContext --> Profile
		MiddlewareGuard --> Profile
		LawyerService --> LawyerDetails
		RequestService --> Request
		ChatService --> ChatRoom
		ChatService --> ChatMessage
		ReviewService --> Review
		ReviewService --> LawyerDetails
		AdminService --> Profile
		AdminService --> Request
		AdminService --> Review
		Profile "1" --> "0..1" UserDetails
		Profile "1" --> "0..1" LawyerDetails
		Profile "1" --> "many" Request : user_id
		Profile "1" --> "many" Request : lawyer_id
		Request "1" --> "0..1" ChatRoom
		ChatRoom "1" --> "many" ChatMessage
		Profile "1" --> "many" Review : user_id
		Profile "1" --> "many" Review : lawyer_id
```

---

## 6. Activity Diagrams

### 6.1 Main Workflow Activity (Client Case Lifecycle)

### Figure 4: Activity Diagram - Main Workflow (Source: Author, original design)

```mermaid
flowchart TD
		A[Client opens UniLaw] --> B{Authenticated?}
		B -- No --> C[Login or Signup]
		C --> D[Role set to user]
		B -- Yes --> E[Browse lawyers]
		D --> E
		E --> F[Apply filters and open lawyer profile]
		F --> G[Submit legal request]
		G --> H[Request status = pending]
		H --> I[Lawyer reviews request]
		I --> J{Lawyer decision}
		J -- Reject --> K[Status = rejected]
		J -- Accept --> L[Status = accepted]
		L --> M[Chat room active]
		M --> N[Realtime case communication]
		N --> O[Lawyer marks completed]
		O --> P[Status = completed]
		P --> Q[Client submits review]
		Q --> R[Recalculate lawyer rating]
		R --> S[Updated lawyer ranking and profile]
```

### 6.2 Activity Diagram - Lawyer Onboarding and Verification

### Figure 5: Activity Diagram - Lawyer Onboarding (Source: Author, original design)

```mermaid
flowchart TD
		A1[Lawyer opens signup page] --> A2[Fill profile and practice details]
		A2 --> A3[Upload certificate and optional photo]
		A3 --> A4[Create auth account]
		A4 --> A5[Insert profiles + lawyer_details]
		A5 --> A6[verified = false]
		A6 --> A7[Lawyer dashboard visible]
		A7 --> A8[Admin reviews credentials]
		A8 --> A9{Admin verification outcome}
		A9 -- Approved --> A10[verified = true]
		A9 -- Not approved --> A11[verified remains false]
		A10 --> A12[Lawyer appears in public listing]
		A11 --> A13[Lawyer hidden from public listing]
```

---

## 7. Sequence Diagrams

### 7.1 Sequence Diagram - Request to Case Chat

### Figure 6: Sequence Diagram - Request and Chat Flow (Source: Author, original design)

```mermaid
sequenceDiagram
		actor User as Client User
		participant UI as Lawyer Profile Page
		participant RF as RequestForm
		participant SB as Supabase DB
		actor Lawyer as Lawyer
		participant LR as Lawyer Requests Page
		participant CR as RequestChatRoom
		participant CH as useRequestChat
		participant RT as Supabase Realtime

		User->>UI: Open lawyer profile
		User->>RF: Submit subject and description
		RF->>SB: INSERT into requests (pending)
		SB-->>RF: Request created
		RF-->>User: Success and redirect to My Requests

		Lawyer->>LR: Open pending requests
		LR->>SB: UPDATE request status = accepted
		SB-->>LR: Update success

		User->>CR: Open case chat
		CR->>CH: loadChat(requestId)
		CH->>SB: SELECT request and chat_room
		alt Room absent
				CH->>SB: INSERT chat_room
		end
		CH->>SB: SELECT chat_messages
		CH->>RT: Subscribe room channel
		CH-->>CR: Render history

		User->>CR: Send message
		CR->>CH: sendMessage(text)
		CH->>SB: INSERT chat_messages
		SB-->>RT: New message event
		RT-->>CR: Push new message to participants
```

### 7.2 Sequence Diagram - Floating AI Assistant

### Figure 7: Sequence Diagram - AI Assistant Flow (Source: Author, original design)

```mermaid
sequenceDiagram
		actor User
		participant FC as FloatingChat
		participant API as Next.js /api/chat
		participant GROQ as Groq LLM API

		User->>FC: Enter legal question
		FC->>API: POST messages JSON
		API->>API: Append UniLaw system prompt
		API->>GROQ: chat/completions request
		GROQ-->>API: Model response
		API-->>FC: reply
		FC-->>User: Render assistant message
```

---

## 8. Data Architecture

### 8.1 Data Components

1. **Authentication store**
	 - Supabase Auth users and session cookies.

2. **Primary relational store (PostgreSQL tables)**
	 - `profiles`
	 - `user_details`
	 - `lawyer_details`
	 - `requests`
	 - `reviews`
	 - `chat_rooms`
	 - `chat_messages`

3. **Object storage**
	 - Bucket: `legal-documents`
	 - Paths include folders such as `photos/{userId}/...` and `certificates/{userId}/...`.

4. **Realtime stream**
	 - Change feeds for `chat_messages` inserts.

### 8.2 Entity Relationship Diagram

### Figure 8: Data Architecture ER Diagram (Source: Author, original design)

```mermaid
erDiagram
		PROFILES {
				uuid id PK
				text role
				text full_name
				text gender
				text photo_url
				timestamptz created_at
		}

		USER_DETAILS {
				uuid id PK,FK
				int age
				boolean gmail_verified
				boolean phone_verified
				boolean aadhar_verified
		}

		LAWYER_DETAILS {
				uuid id PK,FK
				text certificate_url
				int experience
				numeric minimum_fee
				text location
				text description
				boolean verified
				numeric rating
				int total_reviews
		}

		REQUESTS {
				uuid id PK
				uuid user_id FK
				uuid lawyer_id FK
				text subject
				text description
				text status
				timestamptz created_at
		}

		REVIEWS {
				uuid id PK
				uuid user_id FK
				uuid lawyer_id FK
				int rating
				text comment
				timestamptz created_at
		}

		CHAT_ROOMS {
				uuid id PK
				uuid request_id FK
				uuid user_id FK
				uuid lawyer_id FK
		}

		CHAT_MESSAGES {
				uuid id PK
				uuid room_id FK
				uuid request_id FK
				uuid sender_id FK
				uuid receiver_id FK
				text content
				timestamptz created_at
		}

		PROFILES ||--o| USER_DETAILS : has
		PROFILES ||--o| LAWYER_DETAILS : has
		PROFILES ||--o{ REQUESTS : creates_as_user
		PROFILES ||--o{ REQUESTS : assigned_as_lawyer
		PROFILES ||--o{ REVIEWS : writes
		PROFILES ||--o{ REVIEWS : receives
		REQUESTS ||--o| CHAT_ROOMS : owns
		CHAT_ROOMS ||--o{ CHAT_MESSAGES : contains
```

### 8.3 Data Constraints and Integrity Rules

1. Request status lifecycle is constrained to controlled states:
	 - `pending`, `accepted`, `rejected`, `completed`.

2. Profile role drives authorization:
	 - `user`, `lawyer`, `admin`.

3. Lawyer listing visibility depends on verification:
	 - Unverified lawyers are hidden in production mode.

4. Chat access is participant-bound:
	 - Only the request owner and assigned lawyer can access corresponding chat room.

5. Review eligibility is case-completion bound:
	 - Reviews are allowed only after a completed request exists for user-lawyer pair.

### 8.4 Data Dictionary (Essential Fields)

| Entity | Key Fields | Purpose |
|---|---|---|
| `profiles` | `id`, `role`, `full_name` | Master identity and role mapping |
| `user_details` | `age`, verification booleans | KYC-like user verification metadata |
| `lawyer_details` | `certificate_url`, `verified`, `rating` | Professional profile and trust signals |
| `requests` | `user_id`, `lawyer_id`, `status` | Case lifecycle tracking |
| `reviews` | `rating`, `comment` | Reputation and quality feedback |
| `chat_rooms` | `request_id` | Case-to-chat binding |
| `chat_messages` | `room_id`, `sender_id`, `content` | Realtime communication payload |

---

## 9. Security, Access Control, and Reliability

### 9.1 Security Controls

1. Server middleware performs route-level auth and role checks.
2. Session and identity management handled by Supabase Auth.
3. Storage access uses signed URLs for private files.
4. File uploads are path-scoped by authenticated user ID.
5. API keys are server-side environment variables (never client-exposed).

### 9.2 Reliability Controls

1. Chat room creation handles race conditions (`23505` conflict recovery).
2. Graceful error handling in hooks and forms with user feedback.
3. Realtime subscription de-duplicates already displayed messages.
4. Middleware performs session refresh on each request path match.

---

## 10. Technology Stack Summary

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 18, Tailwind CSS |
| Routing Model | Next.js App Router |
| Backend Services | Next.js route handlers + middleware |
| Auth | Supabase Auth |
| Database | Supabase PostgreSQL |
| Storage | Supabase Storage (`legal-documents`) |
| Realtime | Supabase Realtime channels |
| AI Integration | Groq Chat Completions API |

---

## 11. Mapping of Major Components to Files

| Concern | Main Implementation Files |
|---|---|
| Auth context | `src/context/AuthContext.jsx` |
| Role middleware | `src/lib/supabase/middleware.js`, `middleware.js` |
| Supabase clients | `src/lib/supabase/client.js`, `src/lib/supabase/server.js` |
| Lawyer discovery | `src/hooks/useLawyers.js`, `src/app/lawyers/page.jsx` |
| Request workflow | `src/hooks/useRequests.js`, `src/components/requests/RequestForm.jsx` |
| Chat workflow | `src/hooks/useRequestChat.js`, `src/components/chat/RequestChatRoom.jsx` |
| Reviews workflow | `src/hooks/useReviews.js`, `src/lib/helpers/recalculateRating.js` |
| Admin portal | `src/app/admin/**` |
| AI assistant | `src/components/ai/FloatingChat.jsx`, `src/app/api/chat/route.js` |

---

## 12. Assumptions and Notes for Academic Submission

1. All diagrams in this document are original and created specifically for this project report.
2. Table schemas above are inferred from implemented queries/inserts and should be aligned with actual Supabase schema before final defense.
3. If institutional format requires image-based diagrams, the Mermaid diagrams can be exported and inserted as figure images while keeping the same figure numbers.

---

## 13. Conclusion

The UniLaw architecture provides a robust, role-aware legal services platform with:

1. Strong route and role security.
2. Clear separation of concerns through hooks and layered modules.
3. Real-time communication for accepted legal cases.
4. Data-driven trust mechanisms through verification and review aggregation.
5. Administrative control for governance and moderation.
6. AI-assisted legal guidance integrated through a secure server gateway.

This design is suitable for incremental scaling, additional legal modules, and future advanced analytics features.

