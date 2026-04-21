
-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Predictions
CREATE TABLE public.predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  team_a TEXT NOT NULL,
  team_b TEXT NOT NULL,
  stage TEXT NOT NULL,
  venue TEXT NOT NULL,
  prob_a NUMERIC(5,2) NOT NULL,
  prob_draw NUMERIC(5,2) NOT NULL,
  prob_b NUMERIC(5,2) NOT NULL,
  predicted_winner TEXT NOT NULL CHECK (predicted_winner IN ('A','B','D')),
  actual_winner TEXT CHECK (actual_winner IN ('A','B','D')),
  is_correct BOOLEAN GENERATED ALWAYS AS (
    actual_winner IS NOT NULL AND actual_winner = predicted_winner
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own predictions"
  ON public.predictions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own predictions"
  ON public.predictions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own predictions"
  ON public.predictions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own predictions"
  ON public.predictions FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_predictions_user ON public.predictions(user_id);
CREATE INDEX idx_predictions_created ON public.predictions(created_at DESC);

-- Timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_predictions_updated_at
  BEFORE UPDATE ON public.predictions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Public leaderboard view (no emails exposed)
CREATE VIEW public.leaderboard
WITH (security_invoker=on) AS
SELECT
  p.user_id,
  pr.display_name,
  pr.avatar_url,
  COUNT(*)::int AS total_predictions,
  COUNT(*) FILTER (WHERE p.actual_winner IS NOT NULL)::int AS resolved_predictions,
  COUNT(*) FILTER (WHERE p.is_correct)::int AS correct_predictions,
  CASE
    WHEN COUNT(*) FILTER (WHERE p.actual_winner IS NOT NULL) > 0
    THEN ROUND(
      100.0 * COUNT(*) FILTER (WHERE p.is_correct)
      / COUNT(*) FILTER (WHERE p.actual_winner IS NOT NULL),
      1
    )
    ELSE 0
  END AS accuracy_pct
FROM public.predictions p
JOIN public.profiles pr ON pr.user_id = p.user_id
GROUP BY p.user_id, pr.display_name, pr.avatar_url;
