DROP POLICY "Anyone can submit feedback" ON public.feedback;
CREATE POLICY "Anyone can submit feedback"
  ON public.feedback FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(trim(name)) BETWEEN 1 AND 120
    AND char_length(trim(message)) BETWEEN 1 AND 4000
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  );