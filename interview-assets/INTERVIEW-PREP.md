# Musify — Interview Preparation Guide

This guide contains the project explanation, frontend routes, backend endpoints, technologies, concepts, demo flow, and likely interviewer questions with model answers.

> All images in this folder are SVG files. Open them in a browser, insert them into a PowerPoint/Google Slides deck, or convert them to PNG if needed.

---

## 1. One-minute project introduction

> “Musify is a full-stack music streaming application. The frontend is a React single-page application with role-based pages for listeners and administrators. A listener can register, log in, browse songs and albums, play audio, search, like/dislike songs, save podcasts, and view listening activity in a profile page. An administrator has a separate login and signup flow and gets a dashboard where songs, albums, and podcasts can be created, updated, and deleted. The backend is a Spring Boot REST API secured with JWT and Spring Security. User data and media metadata are stored in MySQL, while images and audio files are uploaded to Cloudinary through multipart requests.”

### Short version

> “It is a React + Spring Boot music streaming app with separate listener and admin portals, JWT role-based access, full admin CRUD for songs/albums/podcasts, an HTML5 audio player, and Cloudinary media uploads.”

---

## 2. Interview presentation images

![Project cover](00-project-cover.svg)

![System architecture](01-system-architecture.svg)

![Authentication and role flow](02-auth-role-flow.svg)

![Backend endpoint map](03-api-endpoint-map.svg)

![Admin CRUD workflow](04-admin-crud-flow.svg)

![State and data model](05-state-and-data-model.svg)

![Technology and concepts](06-tech-and-concepts.svg)

![Frontend route map](07-frontend-route-map.svg)

![Listener experience flow](08-user-listening-flow.svg)

---

## 3. Technology stack

### Frontend

| Technology | Version in project | Why it is used |
|---|---:|---|
| React | 19.3.1 | Component-based UI and reusable stateful components |
| Vite | 8.3.5 | Fast dev server and production bundler |
| Tailwind CSS | 4.3.5 | Utility-first styling; project also uses custom CSS |
| React Router | 7.18.5 | Client-side routing, nested layouts, protected routes |
| Axios | 1.21.0 | HTTP client with request/response interceptors |
| Lucide React | 1.70.0 | Icon library |
| react-hot-toast | 2.6.1 | Success/error notifications |
| HTML5 Audio API | Browser API | Actual audio playback, seek, volume, duration |
| oxlint | 1.89.0 | Static lint checks |

Frontend scripts:

```bash
npm run dev     # start Vite dev server
npm run build   # production build
npm run lint    # oxlint checks
npm run preview # preview production build
```

### Backend

| Technology | Version in project | Why it is used |
|---|---:|---|
| Spring Boot | 4.1.2 | REST API application framework |
| Java | 25 | Backend language |
| Maven | Wrapper included | Build and dependency management |
| Spring WebMVC | Boot starter | REST controllers and request handling |
| Spring Security | Boot starter | Authentication/authorization filter chain |
| Spring Data JPA | Boot starter | Repository/ORM layer for MySQL |
| Hibernate | via JPA | Object-relational mapping |
| JJWT | 0.13.0 | JWT creation and validation |
| BCrypt | Spring Security | Password hashing |
| Lombok | Boot managed | Reduces boilerplate with DTO/entity annotations |
| MySQL 8 | JDBC driver | Relational database |
| Cloudinary HTTP SDK | 1.39.0 | Image and audio hosting |

Backend command:

```bash
./mvnw -q -DskipTests compile
```

### Configuration

Frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_ADMIN_SIGNUP_KEY=musify-admin-2026
```

Backend `application.yaml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/musify
    username: root
    password: ${SQL_PASSWORD}
  servlet:
    multipart:
      max-file-size: 50MB
      max-request-size: 50MB
  jpa:
    hibernate:
      ddl-auto: update

cloudinary:
  cloud-name: ${CLOUDINARY_CLOUD_NAME}
  api-key: ${CLOUDINARY_API_KEY}
  api-secret: ${CLOUDINARY_API_SECRET}

jwt:
  secret: ${JWT_SECRET}
  expiration: 86400000

admin:
  signup:
    key: ${ADMIN_SIGNUP_KEY:musify-admin-2026}
```

`86400000` ms = 24 hours.

---

## 4. Architecture at a glance

```text
Browser (React SPA)
   ↓ Axios + Bearer JWT
Spring Security filter chain
   ↓
Controller (Auth / Album / Song / Podcast / Health)
   ↓
DTO + Service layer
   ↓
Repository (Spring Data JPA)
   ↓
MySQL database

Multipart image/audio files
   ↓
Cloudinary
   ↓
URLs stored in MySQL entities
```

### Important design points

- Frontend and backend are decoupled; they communicate through REST APIs.
- Backend is **stateless**: no HTTP session is stored on the server.
- Login returns `verificationToken`; frontend stores it as `userToken`.
- Every protected request sends `Authorization: Bearer <token>`.
- Backend checks roles with `hasRole("USER")` / `hasRole("ADMIN")`.
- Frontend has matching route guards so users see the correct portal.

---

## 5. Frontend routes

Base frontend URL: `http://localhost:5173` during development.

| Route | Page | Access | Purpose |
|---|---|---|---|
| `/welcome` | `Welcome` | Public | First landing page |
| `/role-select` | `RoleSelect` | Public | Choose Listener or Administrator |
| `/login` | `Login` | Public only | Listener login |
| `/register` | `Register` | Public only | Listener signup |
| `/admin/login` | `AdminLogin` | Public only | Admin login |
| `/admin/signup` | `AdminSignup` | Public only | Invite-key admin signup |
| `/` | `DisplayHome` | User | Listener home |
| `/song/:songId` | `DisplaySong` | User | Song detail |
| `/album/:albumId` | `DisplayAlbum` | User | Album detail |
| `/search` | `DisplaySearch` | User | Search catalog |
| `/songs` | `DisplaySongs` | User | All songs |
| `/albums` | `DisplayAlbums` | User | All albums |
| `/profile` | `Profile` | User | Listening stats, liked songs, saved podcasts |
| `/admin` | `AdminDashboard` | Admin | Dashboard with counts and quick actions |
| `/admin/albums` | `AdminResourcePage` | Admin | Album CRUD |
| `/admin/songs` | `AdminResourcePage` | Admin | Song CRUD |
| `/admin/podcasts` | `AdminResourcePage` | Admin | Podcast CRUD |
| `/admin/profile` | `AdminProfile` | Admin | Admin details and permissions |
| `/dashboard` | `DashboardRedirect` | Auth required | Redirects to `/` or `/admin` by role |
| `*` | Navigate | Public | Unknown paths go to `/welcome` |

### Route guards

| Guard | Rule |
|---|---|
| `PublicOnlyRoute` | Authenticated users are redirected to their role home |
| `UserRoute` | Requires authentication; admins are redirected to `/admin` |
| `AdminRoute` | Requires authentication; non-admins are redirected to `/` |
| `DashboardRedirect` | Sends USER to `/`, ADMIN to `/admin` |

---

## 6. Backend REST endpoints

Base backend URL: `http://localhost:8080`.

### Authentication and health

| Method | Endpoint | Auth | Request body | Success |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | Public | `{ "userEmail": "...", "userPassword": "..." }` | `200` + `AuthResponse` |
| `POST` | `/api/auth/register` | Public | `{ "userName": "...", "userEmail": "...", "userPassword": "..." }` | `201` + text message |
| `POST` | `/api/auth/register-admin` | Public | `{ "userName": "...", "userEmail": "...", "userPassword": "...", "adminKey": "..." }` | `201` + text message |
| `GET` | `/api/health/check` | Public | — | `200` + `"Heath Status : UP"` |

Login success response:

```json
{
  "success": true,
  "message": "Authentication Done",
  "verificationToken": "<jwt>",
  "userEmail": "adminmusify@gmail.com",
  "role": "ADMIN"
}
```

The backend does **not** return `userId` or `userName` in the login response, so the frontend stores `userEmail` and `role`.

### Albums

| Method | Endpoint | Auth | Request | Success |
|---|---|---|---|---|
| `GET` | `/api/albums/getAlbums` | USER or ADMIN | — | `200` + album list |
| `GET` | `/api/albums/getAlbum/{albumId}` | USER or ADMIN | — | `200` + album |
| `POST` | `/api/albums/create` | ADMIN | multipart: `request`, `imageFile` | `201` |
| `PUT` | `/api/albums/update/{albumId}` | ADMIN | multipart: `request`, optional `imageFile` | `200` + updated album |
| `DELETE` | `/api/albums/removeAlbums/{albumId}` | ADMIN | — | `200` |

`request` part is a JSON string mapped to `AlbumRequest`:

```json
{
  "albumName": "Midnight Drive",
  "albumDescription": "Late night electronic mixes",
  "bgColour": "#1db954"
}
```

### Songs

| Method | Endpoint | Auth | Request | Success |
|---|---|---|---|---|
| `GET` | `/api/song/getAll` | USER or ADMIN | — | `200` + song list |
| `GET` | `/api/song/getSong/{songId}` | USER or ADMIN | — | `200` + song |
| `POST` | `/api/song/create` | ADMIN | multipart: `request`, `imageFile`, `audioFile` | `201` |
| `PUT` | `/api/song/update/{songId}` | ADMIN | multipart: `request`, optional `imageFile`, optional `audioFile` | `200` + updated song |
| `DELETE` | `/api/song/remove/{songId}` | ADMIN | — | `200` |

`request` part maps to `SongRequest`:

```json
{
  "songName": "Neon Skyline",
  "songAlbum": "Midnight Drive",
  "songDescription": "Musify Sessions",
  "duration": "3:24"
}
```

### Podcasts

| Method | Endpoint | Auth | Request | Success |
|---|---|---|---|---|
| `GET` | `/api/podcasts/getAll` | USER or ADMIN | — | `200` + podcast list |
| `GET` | `/api/podcasts/getPodcast/{podcastId}` | USER or ADMIN | — | `200` + podcast |
| `POST` | `/api/podcasts/create` | ADMIN | multipart: `request`, optional `imageFile`, optional `audioFile` | `201` |
| `PUT` | `/api/podcasts/update/{podcastId}` | ADMIN | multipart: `request`, optional files | `200` + updated podcast |
| `DELETE` | `/api/podcasts/remove/{podcastId}` | ADMIN | — | `200` |

`request` part maps to `PodcastRequest`:

```json
{
  "podcastName": "Soundcheck Weekly",
  "podcastDescription": "Conversations about music",
  "creator": "Musify Originals",
  "category": "Music",
  "episodes": "24"
}
```

### Security rules summary

From `SecurityConfiguration`:

```text
Public:
  /api/auth/login
  /api/auth/register
  /api/auth/register-admin
  /api/health/check
  OPTIONS requests

GET /api/albums/**   → USER or ADMIN
GET /api/song/**     → USER or ADMIN
GET /api/podcasts/** → USER or ADMIN

Everything else        → ADMIN
```

> Important: the song endpoint is singular: `/api/song/...`, while albums and podcasts are plural.

---

## 7. How to call the APIs in Postman

### Login

1. Method: `POST`
2. URL: `http://localhost:8080/api/auth/login`
3. Body: `raw` → `JSON`
4. Send:

```json
{
  "userEmail": "adminmusify@gmail.com",
  "userPassword": "Admin@123"
}
```

5. Copy `verificationToken` from the response.

### Protected request

Add header:

```http
Authorization: Bearer <verificationToken>
```

### Create song

1. Method: `POST`
2. URL: `http://localhost:8080/api/song/create`
3. Authorization: Bearer token
4. Body: `form-data`
5. Add keys:

| Key | Type | Value |
|---|---|---|
| `request` | Text | `{"songName":"Neon Skyline","songAlbum":"Midnight Drive","songDescription":"Musify Sessions","duration":"3:24"}` |
| `imageFile` | File | choose an image |
| `audioFile` | File | choose an audio file |

### Update song

Use `PUT http://localhost:8080/api/song/update/{songId}` with the same parts. Files are optional during update, so an admin can change metadata without re-uploading media.

### cURL example

```bash
curl -X POST http://localhost:8080/api/song/create \
  -H "Authorization: Bearer $TOKEN" \
  -F 'request={"songName":"Neon Skyline","songAlbum":"Midnight Drive","songDescription":"Musify Sessions","duration":"3:24"}' \
  -F 'imageFile=@cover.jpg' \
  -F 'audioFile=@song.mp3'
```

---

## 8. Database entities

| Entity | Main fields |
|---|---|
| `User` | `userId`, `userName`, `userEmail`, `userPassword`, `role = USER or ADMIN` |
| `Album` | `albumId`, `albumName`, `albumDescription`, `bgColour`, `imageUrl` |
| `Song` | `songId`, `songName`, `songAlbum`, `description`, `image`, `audio`, `duration` |
| `Podcast` | `podcastId`, `podcastName`, `podcastDescription`, `creator`, `category`, `episodes`, `imageUrl`, `audioUrl` |

Notes:

- `episodes` is a `String`, not an integer.
- `Song` stores `description` in the entity, while the request DTO uses `songDescription`.
- Cloudinary URLs are stored in `imageUrl`, `image`, `audio`, and `audioUrl`.

---

## 9. Concepts to explain in an interview

| Concept | Where it appears | How to explain it |
|---|---|---|
| SPA | React app | One HTML page loads once; React Router switches views without full page reloads |
| Component-based UI | Songs, albums, forms, player | UI is split into reusable components with clear responsibilities |
| Context API | `AuthContext`, `PlayerContext`, `FavoritesContext` | Avoids prop drilling for data needed by many components |
| Protected routes | `PublicOnlyRoute`, `UserRoute`, `AdminRoute` | Rendering is gated by auth state and role before showing a page |
| Axios interceptor | `src/services/api.js` | Automatically attaches JWT and handles global `401` responses |
| JWT | Login response and Bearer header | Compact signed token proving identity; backend validates it on each request |
| BCrypt | Password encoder bean | One-way salted hashing; raw passwords are never stored |
| RBAC | USER vs ADMIN | Frontend controls navigation; backend enforces the real security boundary |
| REST API | Controllers | Resources exposed with HTTP verbs and URLs |
| DTO | `AlbumRequest`, `SongRequest`, etc. | Controls the request/response contract and avoids exposing entities directly |
| Layered architecture | Controller → Service → Repository | Separates HTTP concerns, business logic, and data access |
| JPA/Hibernate | Repositories and entities | Maps Java objects to MySQL tables; `ddl-auto: update` syncs schema |
| Multipart uploads | Create/update media | JSON metadata is sent as a `request` text part and files as binary parts |
| Cloudinary | File storage service | External media CDN; database stores returned URLs |
| `localStorage` | Auth, favourites, volume, play counts | Keeps UX state across refreshes; not a secure database |
| HTML5 Audio API | Player context | Loads audio URL, plays/pauses, seeks, tracks duration |
| Queue/shuffle/repeat | Player context | Playback state managed in React and applied to the audio element |
| Like/dislike | `FavoritesContext` | Toggling one removes the other; data is user-keyed in `localStorage` |
| CORS | Spring Security config | Allows the React dev server on another origin to call the API |
| Environment variables | `.env` and `application.yaml` | Keeps base URLs and secrets out of source code |
| Invite key | Admin signup | Prevents arbitrary public creation of ADMIN accounts |
| Loading/empty/error states | Data pages | Better UX while API calls run or fail |

---

## 10. Main flows to narrate

### Flow 1 — Welcome to role-based login

```text
/welcome → /role-select
   ├─ Listener → /login or /register
   └─ Administrator → /admin/login or /admin/signup

POST /api/auth/login
   → AuthResponse { verificationToken, userEmail, role }
   → localStorage: userToken + userData
   → role USER → /
   → role ADMIN → /admin
```

### Flow 2 — Admin CRUD

```text
/admin/songs (or albums / podcasts)
   → AdminResourcePage reads config from adminResources.js
   → AdminResourceForm builds FormData
   → POST /create or PUT /update/{id}
   → Spring Controller parses "request" + files
   → Service uploads files to Cloudinary and saves metadata
   → Repository writes to MySQL
   → UI reloads list and shows toast

DELETE /remove/{id}
   → Service deletes record
   → 200 OK
   → UI removes row and shows toast
```

### Flow 3 — Listener likes a song

```text
SongReactionButtons
   → useFavorites().toggleSong(song)
   → liked songs updated
   → same song removed from disliked list
   → saved as musify_favorites_<email>
   → Profile page displays it under Liked Songs
```

### Flow 4 — Playback

```text
Song list / song detail
   → usePlayer().playSong(song, queue)
   → PlayerContext sets currentSong and queue
   → HTMLAudioElement loads audio URL
   → play, pause, next, previous, seek, volume, shuffle, repeat
   → playCounts and volume saved in localStorage
```

---

## 11. Demo script for the interview

1. Start backend on port `8080` and frontend with `npm run dev`.
2. Open `/welcome`; explain that this is the first page.
3. Click **Get started** → `/role-select`.
4. Choose **Administrator** → `/admin/login`.
5. Use the seeded credential helper, or type:

   ```text
   Email: adminmusify@gmail.com
   Password: Admin@123
   ```

6. Show `/admin` dashboard: counts, quick actions, recent songs.
7. Open `/admin/albums`; create an album with a cover image.
8. Open `/admin/songs`; create a song with cover + audio, then edit it, then delete a test item.
9. Open `/admin/podcasts`; create/update/delete a podcast.
10. Show `/admin/profile` and permissions.
11. Sign out, go back to `/role-select`, choose **Listener**.
12. Register or log in as a user.
13. Play a song, like one song, dislike another, then open `/profile` to show saved favourites and listening data.

### Local demo credentials and key

```text
Seeded admin email:    adminmusify@gmail.com
Seeded admin password: Admin@123
Seeded admin username: Admin Musify
Admin signup key:      musify-admin-2026
```

> Say explicitly: “These are local development demo values. In production they should be rotated and kept server-side only.”

---

## 12. Likely interviewer questions and model answers

### A. Project overview

**Q1. Tell me about your project.**

> “Musify is a full-stack music streaming application with two role-based portals. Listeners can browse and play music, save favourites, and view their profile. Administrators get a separate dashboard to manage songs, albums, and podcasts. The frontend is React with Tailwind and React Router; the backend is Spring Boot with Spring Security, JWT, JPA, MySQL, and Cloudinary.”

**Q2. What was your role in the project?**

> “I worked on both sides. On the frontend I built the role-based routes, listener pages, player/favourites state, and reusable admin CRUD pages. On the backend I added secure admin signup, album and song update endpoints, and the complete podcast CRUD API, then aligned the frontend API service with those contracts.”

**Q3. Why did you create two login pages?**

> “Both roles authenticate through the same backend endpoint, but the product experience is different. A listener goes to the music home page and an admin goes to the management dashboard. Separate pages make the entry point clear, while role checks prevent the wrong portal from being used.”

**Q4. What does the role selection page do?**

> “It is a routing decision page. Choosing Listener sends the user to `/login` or `/register`; choosing Administrator sends them to `/admin/login` or `/admin/signup`.”

**Q5. What can an admin do that a user cannot?**

> “A user can read and play content. An admin can also create, update, and delete songs, albums, and podcasts. The backend enforces this: write requests require the ADMIN role.”

---

### B. React and frontend

**Q6. Why did you use React?**

> “React’s component model fits a UI with many reusable pieces such as song rows, album cards, forms, and player controls. Hooks and Context make shared state straightforward, and React Router handles navigation without full page reloads.”

**Q7. Why Vite?**

> “Vite gives a very fast development server and a simple production build. It also integrates cleanly with Tailwind CSS 4 through the Vite plugin.”

**Q8. Why Context API instead of Redux?**

> “The shared state was limited to authentication, player, and favourites. Context API is built into React and was enough for this scale, so adding Redux would have introduced extra boilerplate without a clear benefit.”

**Q9. What are the three contexts?**

> “`AuthContext` stores the user, token, login/register functions, and role helpers. `PlayerContext` manages the queue, current song, playback controls, volume, and play counts. `FavoritesContext` manages liked songs, disliked songs, and saved podcasts.”

**Q10. How do protected routes work?**

> “They are wrapper components. `UserRoute` checks authentication and redirects admins away; `AdminRoute` checks authentication and the ADMIN role; `PublicOnlyRoute` redirects already authenticated users to their role home.”

**Q11. Is frontend route protection enough for security?**

> “No. It only controls the visible UI. The real security boundary is the backend Spring Security filter chain, which rejects unauthorized requests even if someone calls the API directly.”

**Q12. How does your Axios interceptor help?**

> “The request interceptor reads `userToken` from localStorage and adds the Bearer header automatically. The response interceptor detects `401`, clears stored auth data, and redirects to the appropriate login page.”

**Q13. What is stored in localStorage?**

> “`userToken`, `userData`, favourites keyed by email, volume, and play counts. It is used for persistence and UX, not as a secure database.”

**Q14. Is localStorage safe for tokens?**

> “It is convenient for a demo but not ideal for production because JavaScript can read it, so XSS could steal it. A stronger production design would use secure HTTP-only cookies or a refresh-token flow.”

**Q15. How do like and dislike work together?**

> “They are mutually exclusive. Liking a song removes it from disliked songs, and disliking removes it from liked songs. Clicking the active button again toggles it off.”

**Q16. Where do liked songs appear?**

> “In the user profile page. The profile reads the same `FavoritesContext` data that the reaction buttons write.”

**Q17. How does the music player work?**

> “`PlayerContext` holds the active song and queue and controls an HTML audio element. It supports play/pause, next/previous, seek, volume, shuffle, and repeat, and persists volume and play counts.”

**Q18. Is this real-time streaming?**

> “Not in the WebRTC sense. It is progressive HTTP audio playback from Cloudinary URLs through the browser’s audio element.”

**Q19. How did you avoid duplicating admin CRUD code?**

> “I created one `AdminResourcePage` driven by a configuration file, `adminResources.js`. The config defines fields, files, API methods, list keys, and form conversion, so songs, albums, and podcasts reuse the same form/list logic.”

**Q20. How does create differ from update in the admin form?**

> “Create requires the mandatory files and uses `POST`. Update pre-fills the form from the selected item, makes files optional, and uses `PUT` with the resource ID in the URL.”

**Q21. How do you handle API loading and errors?**

> “Pages show loading states while requests run, empty states when lists are empty, and toast or inline error messages when requests fail. The profile page uses `Promise.allSettled` so one failed request does not block the rest.”

---

### C. Spring Boot backend

**Q22. Explain the backend architecture.**

> “Requests hit a Spring MVC controller. The controller validates mapping and parses DTOs or multipart parts, then delegates to a service. The service contains business logic, calls Cloudinary for files when needed, and uses a JPA repository to save or read MySQL records.”

**Q23. What is a DTO and why use one?**

> “A Data Transfer Object defines exactly what the API accepts or returns. It keeps the persistence entity internal, reduces over-posting, and makes the frontend/backend contract explicit.”

**Q24. How does JWT authentication work here?**

> “After credentials pass Spring Security’s authentication manager, `JwtUtil` creates a signed token. The frontend sends that token in the Authorization header. `JwtAuthenticationFilter` validates it before each protected request, and Spring Security checks the required role.”

**Q25. What is in the login response?**

> “`success`, `message`, `verificationToken`, `userEmail`, and `role`. The field name is `verificationToken`, but it is the JWT used as a Bearer token.”

**Q26. Why do you use BCrypt?**

> “BCrypt stores a salted hash instead of a plaintext password. Even if the database leaks, passwords are not directly readable, and hash verification is handled by Spring Security’s password encoder.”

**Q27. How is authorization configured?**

> “Public endpoints are login, register, admin register, and health. GET requests for albums, songs, and podcasts allow USER or ADMIN. Every other request requires ADMIN. The session policy is STATELESS.”

**Q28. What does `STATELESS` mean?**

> “The server does not keep a login session. Each request carries the JWT, so the API can scale horizontally and does not depend on server-side session memory.”

**Q29. What is JPA/Hibernate doing?**

> “JPA repositories provide CRUD operations without writing SQL manually. Hibernate maps entity classes to tables and `ddl-auto: update` updates the schema as entities change during development.”

**Q30. How do file uploads reach the database?**

> “The browser sends `multipart/form-data`. The controller receives a `request` text part plus file parts, maps the text into a DTO, and the service uploads files to Cloudinary. The returned URLs are saved in the MySQL entity.”

**Q31. Why Cloudinary?**

> “It avoids storing large binaries in the application database, provides optimized delivery URLs, and simplifies image/audio serving from the React app.”

**Q32. Why did you make update endpoints instead of delete-and-create?**

> “Update preserves the existing ID and relationships, allows optional file replacement, and is the correct REST semantic for editing an existing resource.”

**Q33. Why did delete responses change from 410 to 200?**

> “Axios treats `2xx` as success. A successful delete should be represented as `200 OK`; `410 GONE` was being handled as an error even though the operation succeeded.”

**Q34. What is the admin signup key?**

> “It is an invitation secret checked by `/api/auth/register-admin`. It prevents arbitrary users from creating ADMIN accounts. The backend reads it from `ADMIN_SIGNUP_KEY` with a local default.”

**Q35. How is CORS handled?**

> “A `CorsFilter` allows common methods and the `Authorization`/`Content-Type` headers from the React origin. `OPTIONS` requests are explicitly permitted.”

**Q36. What does the health endpoint do?**

> “`GET /api/health/check` is a public simple check that returns `Heath Status : UP`, useful for confirming that the backend is running.”

**Q37. How do environment variables fit in?**

> “Secrets such as the JWT secret, SQL password, Cloudinary credentials, and admin key stay in the backend environment. The frontend only needs the API base URL and, for local demo convenience, the signup key.”

---

### D. API and data

**Q38. List the main backend endpoints.**

> “Auth: `/api/auth/login`, `/register`, `/register-admin`, plus `/api/health/check`. Albums: `/api/albums/getAlbums`, `getAlbum/{id}`, `create`, `update/{id}`, `removeAlbums/{id}`. Songs: `/api/song/getAll`, `getSong/{id}`, `create`, `update/{id}`, `remove/{id}`. Podcasts: `/api/podcasts/getAll`, `getPodcast/{id}`, `create`, `update/{id}`, `remove/{id}`.”

**Q39. Why POST for login instead of GET?**

> “Credentials are sent in the request body, not in the URL. GET URLs can be logged, cached, and shared, so they are inappropriate for authentication.”

**Q40. When do you use PUT instead of POST?**

> “POST creates a new resource; PUT updates an existing resource identified by an ID. For example, creating a song uses `/api/song/create`, while editing uses `/api/song/update/{songId}`.”

**Q41. What happens after the JWT expires?**

> “The backend returns `401`. The Axios response interceptor clears `userToken`/`userData` and sends the user back to the correct login page. A production improvement would be a refresh token.”

**Q42. Why does frontend use `userToken` instead of `token`?**

> “That is the key chosen in the existing app’s localStorage contract. Both the Axios interceptor and `AuthContext` consistently read and write that key.”

**Q43. How do you keep frontend and backend contracts aligned?**

> “The endpoint paths live in `AppConstant.java` on the backend and are mirrored in `src/services/api.js` on the frontend. DTO field names such as `songName`, `songAlbum`, and `songDescription` must match the JSON in the `request` part.”

---

### E. Verification, challenges, improvements

**Q44. How did you verify the project?**

> “I ran `npm run build` and `npm run lint` for the frontend, compiled the backend with `./mvnw -DskipTests compile`, and did a browser smoke check of the welcome, role select, admin login, and admin signup pages.”

**Q45. What was the most challenging part?**

> “Aligning the two portals and the multipart API. Admin forms had to support text metadata plus optional or required files, and delete responses had to use a status code the frontend treated as success.”

**Q46. What would you improve next?**

> “I would move likes/dislikes into the backend so they are synced across devices, add refresh tokens, add server-side DTO validation, paginate large lists, write automated tests, and remove the demo signup key from the frontend for production.”

**Q47. How would you deploy this?**

> “Serve the Vite build as static files behind Nginx or a CDN, run the Spring Boot jar as a container or service, use a managed MySQL database, store secrets in a secrets manager, and put HTTPS in front of both.”

**Q48. How do you explain the liked-songs feature honestly?**

> “It is currently stored per user email in browser localStorage and shown in the profile. It works well for the local demo, but a production version would move it into MySQL with a user–song relation.”

---

## 13. Final revision checklist before the interview

- [ ] Start backend and confirm `GET http://localhost:8080/api/health/check`.
- [ ] Start frontend and open `/welcome`.
- [ ] Practise the 60-second introduction out loud.
- [ ] Be able to draw the architecture on a whiteboard.
- [ ] Memorise the five endpoint groups: auth, health, albums, songs, podcasts.
- [ ] Remember: song path is singular `/api/song`.
- [ ] Remember: login token field is `verificationToken`.
- [ ] Remember: uploads use a JSON text part named `request`.
- [ ] Remember: backend is the real security boundary, not React route guards.
- [ ] Mention one honest limitation and one production improvement.
