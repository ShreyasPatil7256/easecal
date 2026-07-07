CREATE TABLE public.feedback (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text NOT NULL, message text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT ON public.feedback TO anon, authenticated;
GRANT ALL ON public.feedback TO service_role;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit feedback" ON public.feedback FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE TABLE public.entries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, date date NOT NULL DEFAULT current_date, calories_eaten int DEFAULT 0, walked_km numeric(6,2) DEFAULT 0, ran_km numeric(6,2) DEFAULT 0, notes text, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (user_id, date));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entries TO authenticated;
GRANT ALL ON public.entries TO service_role;
ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own entries" ON public.entries FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.weights (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, weight_kg numeric(5,2) NOT NULL, recorded_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, DELETE ON public.weights TO authenticated;
GRANT ALL ON public.weights TO service_role;
ALTER TABLE public.weights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own weights" ON public.weights FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.food_scans (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, food_name text NOT NULL, calories int NOT NULL, scanned_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT ON public.food_scans TO authenticated;
GRANT ALL ON public.food_scans TO service_role;
ALTER TABLE public.food_scans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own scans" ON public.food_scans FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX entries_user_date_idx ON public.entries(user_id, date DESC);
CREATE INDEX weights_user_time_idx ON public.weights(user_id, recorded_at DESC);
CREATE INDEX scans_user_time_idx ON public.food_scans(user_id, scanned_at DESC);