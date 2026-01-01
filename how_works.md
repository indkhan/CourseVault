# CourseVault — How It Works (Deep Dive)

This is the onboarding map for new contributors. It explains the “why”, shows concrete code snippets, and points to the exact files so you can ship PRs without reading the entire codebase.

## Stack & Project Layout
- **Framework:** Next.js App Router (server components by default, client components for interactivity).
- **Backend/Data:** Supabase (Postgres + Storage + Auth) with server actions in `lib/actions/*`.
- **UI:** Tailwind + shadcn/ui primitives (consistent tokens: `background`, `border`, `muted`, `primary`).
- **Types:** `types/` for app-level types, `types/supabase.ts` generated from DB schema.
- **Key folders:**
  - `app/` — routes/pages. Server components fetch data; client components handle UI state.
  - `components/` — shared UI (search, layout, filters, cards, infinite list).
  - `lib/actions/` — server-side data access (materials, courses, upload, votes).
  - `app/api/` — API routes for search suggestions and paginated fetches.

## Data Model (Supabase)
- **courses:** `id`, `name`.
- **materials:** `id`, `course_id`, `title`, `file_name`, `file_type`, `material_type`, `exam_type`, `semester`, `description`, `storage_path`, `upvotes`, `downvotes`, `downloads`, `created_at`.
- **votes:** user/material votes.
- **reports:** reports on materials.
- **users:** profile info.
- **storage:** files live in Supabase Storage; DB keeps `storage_path`.

**Why Supabase + server actions?** One stack handles DB, auth, and storage. Server actions keep DB logic centralized and safe from client tampering; UI stays lean and just calls them.

## Core Flows with Code Snippets

### Authentication
- Login/register + magic link powered by Supabase. Callback exchanges code for session.
- Files: `app/auth/page.tsx`, `app/auth/callback/route.ts`.
- User nav listens to auth changes:
```ts
// @components/UserNav.tsx#1-70
useEffect(() => {
  supabase.auth.getUser().then(({ data }) => setUser(data.user));
  const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
    setUser(session?.user ?? null);
  });
  return () => sub?.subscription.unsubscribe();
}, []);
```

### Home (course listing + search entry)
- Server component fetches courses; renders search box and course cards. “Course not here?” links to course request page.
```tsx
// @app/page.tsx#1-46
const courses = await getAllCourses();
return (
  <div className=\"page-container\">
    <SearchForm />
    <CourseGrid courses={courses} />
    <Link href=\"/course-request\">Course not here?</Link>
  </div>
);
```

### Course detail (filters + infinite scroll)
- Server page sanitizes URL filters, fetches first batch, and passes filters to client list.
```tsx
// @app/course/[id]/page.tsx#18-86
const filters = { semester: sanitize(...), materialType: sanitize(...), ... };
const courseMaterials = await getMaterialsByCourse(id, 20, 0, filters);
```
- Infinite scroll keeps filters in subsequent fetches:
```ts
// @components/InfiniteMaterialsList.tsx#37-46
const qs = useMemo(() => {
  const params = new URLSearchParams();
  params.set(\"offset\", offset.toString());
  params.set(\"limit\", pageSize.toString());
  if (query) params.set(\"q\", query);
  Object.entries(additionalParams).forEach(([k, v]) => v && params.set(k, v));
  return params.toString();
}, [offset, pageSize, query, additionalParams]);
```

### Material cards & detail
- Cards show title (fallback to file name), votes, downloads.
```tsx
// @components/MaterialCard.tsx#90-103
<h3 className=\"font-semibold text-base line-clamp-2\">
  {material.title || material.file_name}
</h3>
```
- Detail page renders preview, voting, reporting, and download.
```tsx
// @components/MaterialPageClient.tsx#167-175
<h1 className=\"text-2xl font-semibold mb-2\">
  {material.title || material.file_name}
</h1>
```

### Upload flow
- Client form collects course, semester, material type, file type, **title** (required), description, and file.
```tsx
// @app/upload/page.tsx#148-199
await createMaterial({
  file,
  courseId: selectedCourse,
  title: title.trim(),
  semester,
  materialType,
  examType,
  fileType,
  description,
});
```
- Server action uploads to storage and inserts DB row; titles backfilled for legacy rows.
```ts
// @lib/actions/upload.ts#31-78
const { data: storageResult } = await supabase.storage
  .from(\"materials\")
  .upload(storagePath, file);
await supabase.from(\"materials\").insert(insertPayload);
```

### Search (suggestions + results)
- Two entry points: home search and header search. Both debounce input, show translucent dropdown, and navigate on Enter or click.
```tsx
// @components/SearchForm.tsx#28-52 (debounced fetch)
const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}`);
setSuggestions(data.items || []);
setOpen(true);
```
```tsx
// @components/layout/Header.tsx#80-99 (dropdown styling)
<div className={cn(
  \"absolute left-0 right-0 top-full mt-2 rounded-lg border border-border bg-background/70 backdrop-blur-md shadow-xl overflow-hidden z-30\",
  !visible && \"hidden\"
)}>
```
- Suggestions API returns up to 6 combined courses/materials.
```ts
// @app/api/search/suggestions/route.ts#14-58
const coursesPromise = supabase.from(\"courses\").select(\"id,name\").ilike(\"name\", term).limit(6);
const materialsPromise = supabase.from(\"materials\")
  .select(`id,title,file_name,courses!inner(name)`)
  .or(`title.ilike.${term},file_name.ilike.${term}`)
  .limit(6);
```
- Search results page reads `q` and filters, fetches via `getMaterials`, renders infinite list.
```tsx
// @app/search/page.tsx#39-69
const materials = await getMaterials({ searchQuery: query, limit: 20, offset: 0, filters });
<InfiniteMaterialsList
  initialItems={materials}
  fetchUrl=\"/api/materials\"
  query={query}
  additionalParams={{ course: filters.courseId, ... }}
/>
```
- Query matching includes title, file_name, description, and course name (by course_id match).
```ts
// @lib/actions/materials.ts#83-105
const orParts = [`title.ilike.${term}`, `file_name.ilike.${term}`, `description.ilike.${term}`];
if (courseIds.length) orParts.push(`course_id.in.(${courseIds.join(\",\")})`);
query = query.or(orParts.join(\",\"));
```
- Pagination API for infinite scroll passes q and filters.
```ts
// @app/api/materials/route.ts#6-33
const materials = await getMaterials({ searchQuery, offset, limit, filters: { courseId, semester, ... } });
return NextResponse.json({ items: materials, hasMore: materials.length === limit });
```

### Filters & URL state
- Filters are URL-driven; sanitize on server to avoid invalid values.
```ts
// @app/course/[id]/page.tsx#20-37
const sanitize = (value, allowed) => value && allowed.includes(value) ? value : undefined;
const filters = { semester: sanitize(paramsObj.semester, allowedSemesters), ... };
```
- Infinite list resets when query/filters change.
```ts
// @components/InfiniteMaterialsList.tsx#30-35
useEffect(() => {
  setItems(initialItems);
  setOffset(initialItems.length);
  setHasMore(initialItems.length === pageSize);
}, [initialItems, pageSize, query, JSON.stringify(additionalParams)]);
```

### Voting & downloads
- Votes calculated as score = upvotes - downvotes; server action enforces one vote per user.
```ts
// @lib/actions/votes.ts#20-60
await supabase.from(\"votes\").upsert({ user_id: userId, material_id: materialId, value });
```
- Downloads increment before fetching file URL.
```ts
// @components/InfiniteMaterialsList.tsx#63-71
await incrementDownloadCount(material.id);
const url = await getFileUrl(material.storage_path);
```

### Course request page
- Simple instructions + email `uskh00001@uni-saarland.de`; back to main.
```tsx
// @app/course-request/page.tsx#47-71
<p>Email us at <a href=\"mailto:uskh00001@uni-saarland.de\">uskh00001@uni-saarland.de</a></p>
```

## How to Work With It (Recipes)

### Run locally
1) Set `.env.local`: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, auth cookie secrets if any.
2) `npm install`
3) `npm run dev`

### Add a new feature
- Put data fetching in server components; business logic/DB in `lib/actions/*`.
- For interactivity, create a client component and pass data as props.
- Keep filters/search in the URL so pagination and sharing work.

### Change the database
- Alter tables in Supabase SQL editor; regenerate `types/supabase.ts` (or update manually if needed).
- Mirror shapes in `types/database.ts` and `types/index.ts` where consumed.
- Backfill example (titles): 
```sql
alter table materials add column if not exists title text;
update materials set title = file_name where title is null;
```

### Adjust search
- Suggestions: tweak `/api/search/suggestions` and dropdown UI in `SearchForm` / `Header`.
- Results matching/ranking: edit `getMaterials` (OR conditions, sorting).
- Page rendering: `app/search/page.tsx` (server) + `InfiniteMaterialsList` (client) + `/api/materials`.

### Upload/storage
- Use `createMaterial` to upload + insert DB; it handles auth, storage path, and revalidation. Never upload directly from client without server action.

### Styling patterns
- Use shadcn/Tailwind tokens; translucent dropdown pattern: `bg-background/70 backdrop-blur-md shadow-xl`.
- Keep cards and lists consistent (spacing, borders, muted text).

## Contributing Workflow
- Branch from main; keep scope tight.
- Update types when DB changes.
- Validate inputs in server actions; guard auth where required.
- Test checklist after changes:
  - Search suggestions + Enter -> results.
  - Course page filters + infinite scroll.
  - Upload (title required) and download increments.
  - Votes still behave (up/down single vote).
- Open PR with: summary, screenshots (if UI), test steps, and any SQL run.\n

## Quick File Map (open these first)
- Pages: `app/page.tsx`, `app/search/page.tsx`, `app/course/[id]/page.tsx`, `app/upload/page.tsx`, `app/course-request/page.tsx`
- Core components: `components/SearchForm.tsx`, `components/layout/Header.tsx`, `components/InfiniteMaterialsList.tsx`, `components/MaterialCard.tsx`
- Data actions: `lib/actions/materials.ts`, `lib/actions/upload.ts`, `lib/actions/courses.ts`, `lib/actions/votes.ts`
- APIs: `app/api/search/suggestions/route.ts`, `app/api/materials/route.ts`, `app/api/courses/[id]/materials/route.ts`
\nUse this doc as your fast lane: it tells you what, why, and where so you can start shipping without trawling the entire codebase.
