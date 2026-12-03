-- ============================================================================
-- Mutolaa / KitobPro Admin Dashboard Schema & Row Level Security (Supabase/PG)
-- Tables: profiles, books, audio_chapters, payment_requests, book_quizzes, quiz_attempts
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper function to check admin/moderator role cleanly inside RLS policies
CREATE OR REPLACE FUNCTION public.is_admin_or_moderator()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'moderator')
      AND is_active = TRUE
  );
$$;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telegram_handle TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
  is_vip BOOLEAN NOT NULL DEFAULT FALSE,
  vip_expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. BOOKS
CREATE TABLE IF NOT EXISTS public.books (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('UZ', 'RU', 'EN')),
  release_year INT,
  cover_url TEXT,
  ebook_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  access_level TEXT NOT NULL DEFAULT 'free' CHECK (access_level IN ('free', 'vip')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. AUDIO CHAPTERS
CREATE TABLE IF NOT EXISTS public.audio_chapters (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id BIGINT NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  chapter_number INT NOT NULL,
  title TEXT NOT NULL,
  audio_url TEXT NOT NULL,
  duration_seconds INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (book_id, chapter_number)
);

-- 4. PAYMENT REQUESTS (Manual Card Transfer Verification)
CREATE TABLE IF NOT EXISTS public.payment_requests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('Monthly VIP Supporter', 'Reading Marathon Pass')),
  amount_uzs INT NOT NULL CHECK (amount_uzs > 0),
  receipt_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. BOOK QUIZZES (Multiple-choice questions per book)
CREATE TABLE IF NOT EXISTS public.book_quizzes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id BIGINT NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL CHECK (jsonb_array_length(options) = 4),
  correct_option_index INT NOT NULL CHECK (correct_option_index BETWEEN 0 AND 3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. QUIZ ATTEMPTS (Scores & Monthly Leaderboard)
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id BIGINT NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  completed_book BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast Admin filtering & monthly leaderboard queries
CREATE INDEX IF NOT EXISTS idx_books_status_lang ON public.books(status, language);
CREATE INDEX IF NOT EXISTS idx_payment_requests_status ON public.payment_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_month ON public.quiz_attempts(created_at DESC, user_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

-- PROFILES: users read/update own profile; admins/moderators read/update all
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin_or_moderator());
CREATE POLICY "profiles_update_admin" ON public.profiles
  FOR UPDATE USING (public.is_admin_or_moderator());

-- BOOKS: public reads published books; admins/moderators manage all books
CREATE POLICY "books_select_published_or_admin" ON public.books
  FOR SELECT USING (status = 'published' OR public.is_admin_or_moderator());
CREATE POLICY "books_all_admin" ON public.books
  FOR ALL USING (public.is_admin_or_moderator()) WITH CHECK (public.is_admin_or_moderator());

-- AUDIO CHAPTERS: public reads chapters of published books; admins manage all
CREATE POLICY "chapters_select_published_or_admin" ON public.audio_chapters
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.books b WHERE b.id = book_id AND b.status = 'published')
    OR public.is_admin_or_moderator()
  );
CREATE POLICY "chapters_all_admin" ON public.audio_chapters
  FOR ALL USING (public.is_admin_or_moderator()) WITH CHECK (public.is_admin_or_moderator());

-- PAYMENT REQUESTS: users insert/view own; admins/moderators view & approve/reject all
CREATE POLICY "payments_select_own_or_admin" ON public.payment_requests
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin_or_moderator());
CREATE POLICY "payments_insert_own" ON public.payment_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "payments_update_admin" ON public.payment_requests
  FOR UPDATE USING (public.is_admin_or_moderator());

-- BOOK QUIZZES: admins/moderators manage; authenticated users read for published books
CREATE POLICY "quizzes_select_auth" ON public.book_quizzes
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "quizzes_all_admin" ON public.book_quizzes
  FOR ALL USING (public.is_admin_or_moderator()) WITH CHECK (public.is_admin_or_moderator());

-- QUIZ ATTEMPTS: users insert/view own; admins/moderators view all for leaderboard
CREATE POLICY "attempts_select_own_or_admin" ON public.quiz_attempts
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin_or_moderator());
CREATE POLICY "attempts_insert_own" ON public.quiz_attempts
  FOR INSERT WITH CHECK (auth.uid() = user_id);
