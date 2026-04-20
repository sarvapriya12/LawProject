# UniLaw: Algorithms and Pseudocode of Core Functionality

## Document Purpose

This document contains proposed algorithms and pseudocode for the core functionality of UniLaw.  
Each algorithm is uniquely labeled and includes a short description to make it easy to reference in design and implementation documents.

## Pseudocode Style

- Keywords are uppercase: `IF`, `FOR`, `RETURN`, `TRY`, `CATCH`
- Indentation represents logical blocks
- Function and variable names are descriptive

---

## Core Algorithm Index

| Label | Core Functionality |
|---|---|
| ALG-01 | Session Bootstrap and Profile Resolution |
| ALG-02 | Middleware Route Protection and Role Redirection |
| ALG-03 | User Signup and Initial Profile Creation |
| ALG-04 | Lawyer Signup, Credential Upload, and Pending Verification |
| ALG-05 | Login and Role-Based Landing Redirect |
| ALG-06 | Lawyer Discovery with Multi-Filter Query |
| ALG-07 | Legal Request Submission |
| ALG-08 | Request Listing and Role-Scoped Fetch |
| ALG-09 | Lawyer Request Status Transition |
| ALG-10 | Chat Room Initialization and Authorization |
| ALG-11 | Realtime Case Messaging |
| ALG-12 | Review Submission and Rating Recalculation |
| ALG-13 | Secure File Upload to Storage |
| ALG-14 | Signed URL Retrieval for Protected Files |
| ALG-15 | AI Legal Assistant Request Pipeline |
| ALG-16 | Admin Lawyer Verification Toggle |

---

## ALG-01: Session Bootstrap and Profile Resolution

Label: ALG-01  
Description: Resolves authenticated user session and loads role/profile details for global app state.

```text
FUNCTION BootstrapSession()
	SET user <- SupabaseAuth.GetCurrentUser()

	IF user IS NULL THEN
		SET Context.user <- NULL
		SET Context.profile <- NULL
		SET Context.loading <- FALSE
		RETURN
	END IF

	SET profile <- DB.SelectSingle(
		table = "profiles",
		where = { id: user.id }
	)

	SET Context.user <- user
	SET Context.profile <- profile
	SET Context.loading <- FALSE
END FUNCTION
```

---

## ALG-02: Middleware Route Protection and Role Redirection

Label: ALG-02  
Description: Enforces authentication and role-based access for protected, role-only, and auth pages.

```text
FUNCTION EnforceRouteAccess(requestPath, sessionUser)
	DEFINE PROTECTED = ["/dashboard"]
	DEFINE USER_ONLY = ["/dashboard/user"]
	DEFINE LAWYER_ONLY = ["/dashboard/lawyer"]
	DEFINE ADMIN_ONLY = ["/admin"]
	DEFINE AUTH_ROUTES = ["/login", "/signup"]

	IF sessionUser IS NULL AND requestPath STARTS_WITH_ANY(PROTECTED) THEN
		RETURN Redirect("/login?next=" + requestPath)
	END IF

	IF sessionUser IS NULL AND requestPath STARTS_WITH_ANY(ADMIN_ONLY) THEN
		RETURN Redirect("/login")
	END IF

	IF sessionUser IS NOT NULL THEN
		SET role <- DB.SelectSingle("profiles", { id: sessionUser.id }).role

		IF requestPath STARTS_WITH_ANY(AUTH_ROUTES) THEN
			IF role = "lawyer" THEN RETURN Redirect("/dashboard/lawyer") END IF
			IF role = "user" THEN RETURN Redirect("/dashboard/user") END IF
			IF role = "admin" THEN RETURN Redirect("/admin") END IF
			RETURN Redirect("/")
		END IF

		IF requestPath STARTS_WITH_ANY(USER_ONLY) AND role NOT_IN ["user", "admin"] THEN
			IF role = "lawyer" THEN RETURN Redirect("/dashboard/lawyer") END IF
			RETURN Redirect("/")
		END IF

		IF requestPath STARTS_WITH_ANY(LAWYER_ONLY) AND role NOT_IN ["lawyer", "admin"] THEN
			IF role = "user" THEN RETURN Redirect("/dashboard/user") END IF
			RETURN Redirect("/")
		END IF

		IF requestPath STARTS_WITH_ANY(ADMIN_ONLY) AND role != "admin" THEN
			IF role = "lawyer" THEN RETURN Redirect("/dashboard/lawyer") END IF
			IF role = "user" THEN RETURN Redirect("/dashboard/user") END IF
			RETURN Redirect("/")
		END IF
	END IF

	RETURN Allow()
END FUNCTION
```

---

## ALG-03: User Signup and Initial Profile Creation

Label: ALG-03  
Description: Registers a normal user, optionally uploads profile photo, and inserts user-specific details.

```text
FUNCTION RegisterUser(formInput, optionalPhoto)
	VALIDATE formInput.requiredFields

	SET authResult <- Auth.SignUp(formInput.email, formInput.password)
	IF authResult.error EXISTS THEN
		RETURN Failure(authResult.error)
	END IF

	SET userId <- authResult.user.id
	SET photoPath <- NULL

	IF optionalPhoto EXISTS THEN
		photoPath <- UploadFile(optionalPhoto, folder = "photos")
	END IF

	DB.Insert("profiles", {
		id: userId,
		role: "user",
		full_name: formInput.fullName,
		gender: formInput.gender,
		photo_url: photoPath
	})

	DB.Insert("user_details", {
		id: userId,
		age: TO_INT(formInput.age),
		gmail_verified: formInput.gmailVerified,
		phone_verified: formInput.phoneVerified,
		aadhar_verified: formInput.aadharVerified
	})

	RETURN Success("/dashboard/user")
END FUNCTION
```

---

## ALG-04: Lawyer Signup, Credential Upload, and Pending Verification

Label: ALG-04  
Description: Registers lawyer account with mandatory certificate upload and creates pending verification profile.

```text
FUNCTION RegisterLawyer(formInput, optionalPhoto, certificateFile)
	VALIDATE formInput.requiredFields
	IF certificateFile IS NULL THEN
		RETURN Failure("Degree certificate is required")
	END IF

	SET authResult <- Auth.SignUp(formInput.email, formInput.password)
	IF authResult.error EXISTS THEN
		RETURN Failure(authResult.error)
	END IF

	SET userId <- authResult.user.id
	SET photoPath <- NULL
	IF optionalPhoto EXISTS THEN
		photoPath <- UploadFile(optionalPhoto, folder = "photos")
	END IF

	SET certificatePath <- UploadFile(certificateFile, folder = "certificates")

	DB.Insert("profiles", {
		id: userId,
		role: "lawyer",
		full_name: formInput.fullName,
		gender: formInput.gender,
		photo_url: photoPath
	})

	DB.Insert("lawyer_details", {
		id: userId,
		certificate_url: certificatePath,
		experience: TO_INT(formInput.experience),
		minimum_fee: TO_FLOAT(formInput.minimumFee),
		location: formInput.location,
		description: formInput.description,
		verified: FALSE,
		rating: 0,
		total_reviews: 0
	})

	RETURN Success("/dashboard/lawyer")
END FUNCTION
```

---

## ALG-05: Login and Role-Based Landing Redirect

Label: ALG-05  
Description: Authenticates user credentials and redirects to intended or role-default page.

```text
FUNCTION LoginAndRedirect(email, password, nextPath)
	SET loginResult <- Auth.SignInWithPassword(email, password)
	IF loginResult.error EXISTS THEN
		RETURN Failure(loginResult.error)
	END IF

	SET userId <- loginResult.user.id
	SET role <- DB.SelectSingle("profiles", { id: userId }).role

	IF nextPath EXISTS THEN
		RETURN Redirect(nextPath)
	END IF

	IF role = "lawyer" THEN RETURN Redirect("/dashboard/lawyer") END IF
	IF role = "admin" THEN RETURN Redirect("/admin") END IF
	RETURN Redirect("/dashboard/user")
END FUNCTION
```

---

## ALG-06: Lawyer Discovery with Multi-Filter Query

Label: ALG-06  
Description: Fetches lawyer profiles with conditional filtering and production-only verification filter.

```text
FUNCTION FetchLawyers(filters, isDevMode)
	SET query <- DB.Query("lawyer_details").SelectWithProfileJoin()

	IF isDevMode = FALSE THEN
		query <- query.Where("verified", EQUALS, TRUE)
	END IF

	IF filters.city EXISTS THEN
		query <- query.Where("location", EQUALS, filters.city)
	END IF

	IF filters.maxFee EXISTS THEN
		query <- query.Where("minimum_fee", LTE, TO_NUMBER(filters.maxFee))
	END IF

	IF filters.minExperience EXISTS THEN
		query <- query.Where("experience", GTE, TO_NUMBER(filters.minExperience))
	END IF

	IF filters.minRating EXISTS THEN
		query <- query.Where("rating", GTE, TO_NUMBER(filters.minRating))
	END IF

	RETURN query.OrderBy("rating", DESC).Execute()
END FUNCTION
```

---

## ALG-07: Legal Request Submission

Label: ALG-07  
Description: Creates a new legal request from user to selected lawyer.

```text
FUNCTION SubmitLegalRequest(userId, lawyerId, subject, description)
	VALIDATE userId, lawyerId, subject, description

	SET insertResult <- DB.Insert("requests", {
		user_id: userId,
		lawyer_id: lawyerId,
		subject: subject,
		description: description,
		status: "pending"
	})

	IF insertResult.error EXISTS THEN
		RETURN Failure(insertResult.error)
	END IF

	RETURN Success("Request submitted")
END FUNCTION
```

---

## ALG-08: Request Listing and Role-Scoped Fetch

Label: ALG-08  
Description: Returns requests filtered by currently logged role (user or lawyer).

```text
FUNCTION FetchRequestsForActor(actorId, actorRole)
	SET query <- DB.Query("requests").SelectWithUserAndLawyerProfiles()

	IF actorRole = "user" THEN
		query <- query.Where("user_id", EQUALS, actorId)
	ELSE IF actorRole = "lawyer" THEN
		query <- query.Where("lawyer_id", EQUALS, actorId)
	END IF

	RETURN query.OrderBy("created_at", DESC).Execute()
END FUNCTION
```

---

## ALG-09: Lawyer Request Status Transition

Label: ALG-09  
Description: Updates request lifecycle states during case handling.

```text
FUNCTION UpdateRequestStatus(requestId, newStatus)
	DEFINE ALLOWED_STATUSES = ["pending", "accepted", "rejected", "completed"]

	IF newStatus NOT_IN ALLOWED_STATUSES THEN
		RETURN Failure("Invalid status")
	END IF

	SET updateResult <- DB.Update(
		table = "requests",
		where = { id: requestId },
		values = { status: newStatus }
	)

	IF updateResult.error EXISTS THEN
		RETURN Failure(updateResult.error)
	END IF

	RETURN Success(newStatus)
END FUNCTION
```

---

## ALG-10: Chat Room Initialization and Authorization

Label: ALG-10  
Description: Validates participant access, creates chat room if missing, and loads message history.

```text
FUNCTION InitializeCaseChat(requestId, currentUserId)
	SET request <- DB.SelectSingle("requests", { id: requestId })
	IF request IS NULL THEN
		RETURN Failure("Request not found")
	END IF

	IF currentUserId NOT_IN [request.user_id, request.lawyer_id] THEN
		RETURN Failure("Unauthorized chat access")
	END IF

	SET room <- DB.SelectMaybeSingle("chat_rooms", { request_id: requestId })

	IF room IS NULL THEN
		TRY
			room <- DB.InsertAndReturn("chat_rooms", {
				request_id: request.id,
				user_id: request.user_id,
				lawyer_id: request.lawyer_id
			})
		CATCH conflictError
			IF conflictError.code = "23505" THEN
				room <- DB.SelectSingle("chat_rooms", { request_id: requestId })
			ELSE
				RETURN Failure(conflictError)
			END IF
		END TRY
	END IF

	SET messages <- DB.Query("chat_messages")
		.Where("room_id", EQUALS, room.id)
		.OrderBy("created_at", ASC)
		.Execute()

	RETURN Success({ request, room, messages })
END FUNCTION
```

---

## ALG-11: Realtime Case Messaging

Label: ALG-11  
Description: Sends a message and receives new inserts via realtime subscription.

```text
FUNCTION SendCaseMessage(room, request, senderId, text)
	SET content <- TRIM(text)
	IF content IS EMPTY THEN RETURN Failure("Empty message") END IF

	IF senderId = request.user_id THEN
		receiverId <- request.lawyer_id
	ELSE
		receiverId <- request.user_id
	END IF

	SET result <- DB.Insert("chat_messages", {
		room_id: room.id,
		request_id: request.id,
		sender_id: senderId,
		receiver_id: receiverId,
		content: content
	})

	IF result.error EXISTS THEN
		RETURN Failure(result.error)
	END IF

	RETURN Success("Sent")
END FUNCTION

FUNCTION SubscribeRoomMessages(roomId, onMessage)
	CREATE realtimeChannel FOR table "chat_messages"
	FILTER event = "INSERT" AND room_id = roomId

	ON_EVENT(payload)
		IF payload.new.id NOT_ALREADY_IN_LOCAL_STATE THEN
			onMessage(payload.new)
		END IF
	END_EVENT

	RETURN realtimeChannel
END FUNCTION
```

---

## ALG-12: Review Submission and Rating Recalculation

Label: ALG-12  
Description: Submits lawyer review and recomputes aggregate rating metrics.

```text
FUNCTION SubmitReview(userId, lawyerId, rating, comment)
	VALIDATE rating IN [1..5]

	SET insertResult <- DB.Insert("reviews", {
		user_id: userId,
		lawyer_id: lawyerId,
		rating: rating,
		comment: comment
	})

	IF insertResult.error EXISTS THEN
		RETURN Failure(insertResult.error)
	END IF

	CALL RecalculateLawyerRating(lawyerId)
	RETURN Success("Review submitted")
END FUNCTION

FUNCTION RecalculateLawyerRating(lawyerId)
	SET reviewList <- DB.Query("reviews")
		.Where("lawyer_id", EQUALS, lawyerId)
		.Select("rating")
		.Execute()

	SET total <- LENGTH(reviewList)
	IF total = 0 THEN
		average <- 0
	ELSE
		average <- ROUND_TO_2_DECIMALS(SUM(reviewList.rating) / total)
	END IF

	DB.Update("lawyer_details", { id: lawyerId }, {
		rating: average,
		total_reviews: total
	})
END FUNCTION
```

---

## ALG-13: Secure File Upload to Storage

Label: ALG-13  
Description: Uploads file under user-scoped path to satisfy storage authorization policies.

```text
FUNCTION UploadFile(file, folder)
	SET authUser <- Auth.GetCurrentUser()
	IF authUser IS NULL THEN
		RETURN Failure("Not authenticated")
	END IF

	SET ext <- GetFileExtension(file.name)
	SET path <- folder + "/" + authUser.id + "/" + CurrentTimestamp() + "." + ext

	SET uploadResult <- Storage.Upload(
		bucket = "legal-documents",
		filePath = path,
		file = file,
		upsert = TRUE
	)

	IF uploadResult.error EXISTS THEN
		RETURN Failure(uploadResult.error)
	END IF

	RETURN Success(path)
END FUNCTION
```

---

## ALG-14: Signed URL Retrieval for Protected Files

Label: ALG-14  
Description: Creates temporary signed URL for private file rendering/downloading.

```text
FUNCTION GetProtectedFileUrl(filePath, expiresInSeconds)
	IF expiresInSeconds IS NULL THEN
		expiresInSeconds <- 3600
	END IF

	SET signedResult <- Storage.CreateSignedUrl(
		bucket = "legal-documents",
		filePath = filePath,
		expiresIn = expiresInSeconds
	)

	IF signedResult.error EXISTS THEN
		RETURN Failure(signedResult.error)
	END IF

	RETURN Success(signedResult.url)
END FUNCTION
```

---

## ALG-15: AI Legal Assistant Request Pipeline

Label: ALG-15  
Description: Handles frontend-to-server AI request flow and external LLM completion response.

```text
FUNCTION HandleAIChatPost(messages)
	DEFINE SYSTEM_PROMPT =
		"You are UniLaw AI, concise legal assistant for India..."

	IF ENV.GROQ_API_KEY IS MISSING THEN
		RETURN HTTP_500("API key not configured")
	END IF

	SET payload <- {
		model: "llama-3.1-8b-instant",
		max_tokens: 300,
		messages: [
			{ role: "system", content: SYSTEM_PROMPT },
			...messages
		]
	}

	SET apiResponse <- HTTP.POST(
		url = "https://api.groq.com/openai/v1/chat/completions",
		headers = {
			Authorization: "Bearer " + ENV.GROQ_API_KEY,
			ContentType: "application/json"
		},
		body = payload
	)

	IF apiResponse.status NOT_OK THEN
		RETURN HTTP_ERROR(apiResponse.status, apiResponse.errorMessage)
	END IF

	RETURN HTTP_200({ reply: apiResponse.choices[0].message.content })
END FUNCTION
```

---

## ALG-16: Admin Lawyer Verification Toggle

Label: ALG-16  
Description: Allows admin to approve or revoke lawyer verification state.

```text
FUNCTION ToggleLawyerVerification(lawyerId, currentVerifiedState)
	SET nextState <- NOT currentVerifiedState

	SET updateResult <- DB.Update(
		table = "lawyer_details",
		where = { id: lawyerId },
		values = { verified: nextState }
	)

	IF updateResult.error EXISTS THEN
		RETURN Failure("Verification update failed")
	END IF

	IF nextState = TRUE THEN
		RETURN Success("Lawyer verified")
	ELSE
		RETURN Success("Lawyer unverified")
	END IF
END FUNCTION
```

---

## Quick Mapping to Core Modules

| Label | Main Module Alignment |
|---|---|
| ALG-01, ALG-05 | Auth context and login pages |
| ALG-02 | Middleware guard and route security |
| ALG-03, ALG-04 | Signup flows for user and lawyer |
| ALG-06 | Lawyer listing and filter hooks |
| ALG-07, ALG-08, ALG-09 | Request creation, retrieval, and state transitions |
| ALG-10, ALG-11 | Chat room setup and realtime messaging |
| ALG-12 | Reviews and rating updates |
| ALG-13, ALG-14 | Storage helpers for uploads and signed URLs |
| ALG-15 | AI assistant API route |
| ALG-16 | Admin lawyer moderation |

