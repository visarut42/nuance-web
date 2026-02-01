# Nuance Platform: Design & Engineering Specifications

## 1. Design Language: "Ethereal Connectivity"
**Core Philosophy**: The UI should feel like a breathing canvas.
**Glassmorphism Implementation**:
- **Backgrounds**: Use abstract, watercolor-blended backgrounds that shift slowly (CSS Keyframes).
- **Cards**:
  - `backdrop-filter: blur(16px) saturate(180%)`
  - `background: rgba(255, 255, 255, 0.4)` (Light Mode) or `rgba(17, 25, 40, 0.75)` (Dark Mode).
  - `border: 1px solid rgba(255, 255, 255, 0.125)`
  - **Shadows**: Soft, colored shadows derived from the content (e.g., if the artwork is blue, the shadow casts a faint blue glow).

## 2. System Architecture

### Frontend (Next.js 14+)
- **Routing**: App Router (`app/`).
- **Data Fetching**: Server Components for SEO-critical pages (Profile, Gallery). Client Components for interactive parts (Canvas, Chat).
- **State Management**: `Zustand` for efficiently managing the "Global Canvas State" and "Chat Store".
- **Realtime**: `Socket.io-client` connected to a custom Node.js/Next.js API route or Supabase Realtime.

### Backend Recommendation
**Option A: Supabase (Recommended for Speed)**
- **Auth**: Built-in support for generic OAuth. For "Portfolio Login", custom flows using Behance API can be mapped to Supabase users.
- **Database**: PostgreSQL.
- **Storage**: Supabase Storage for high-res artwork.

**Option B: Custom Node.js (Recommended for Control)**
- **Server**: Express/NestJS.
- **WebSockets**: Native Socket.io support (better for the complex Co-Create canvas synchronization).

## 3. Database Schema (PostgreSQL)

```sql
-- 1. Users: The Artists
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    portfolio_provider TEXT CHECK (portfolio_provider IN ('behance', 'instagram', 'manual')),
    portfolio_external_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Artworks: The Soul
CREATE TABLE artworks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artist_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT,
    description TEXT,
    image_url TEXT NOT NULL,
    medium_tags TEXT[], -- ['oil', 'digital', 'charcoal']
    dominant_colors TEXT[], -- ['#FF5733', '#C70039'] for color-matching algo
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Matches: The Connection
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    initiator_id UUID REFERENCES users(id),
    target_artwork_id UUID REFERENCES artworks(id), -- User swiped on a specific piece
    status TEXT DEFAULT 'pending', -- 'matched', 'rejected'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. CoCreate_Sessions: The Studio
CREATE TABLE cocreate_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_id UUID REFERENCES users(id),
    session_code VARCHAR(6) UNIQUE NOT NULL,
    canvas_snapshot JSONB, -- Initial state or autosave
    is_live BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 4. Admin Workflows

### Verification Queue
- **Trigger**: New user signs up or connects Portfolio.
- **Admin View**: Grid of "Pending Artists" showing their top 3 imported works.
- **Action**: [ Verify ] (Badge granted) / [ Reject ] (Generic feedback sent).

### The "Deep Clean" (Moderation)
- **Trigger**: Artwork flag count > 3.
- **Admin View**: Side-by-side comparison of Reported Work vs. Community Guidelines.
- **Action**: "Vizier's Decree" (Ban/Hide).
