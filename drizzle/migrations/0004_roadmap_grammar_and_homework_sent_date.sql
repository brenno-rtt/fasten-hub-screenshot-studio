CREATE TABLE public.roadmap_grammar_items (
  item_key text PRIMARY KEY,
  stage_key text NOT NULL,
  text text NOT NULL,
  grammar_review_id uuid REFERENCES public.grammar_reviews(id) ON DELETE SET NULL,
  position integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX roadmap_grammar_items_stage_position_idx ON public.roadmap_grammar_items (stage_key, position);
CREATE INDEX roadmap_grammar_items_review_idx ON public.roadmap_grammar_items (grammar_review_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_grammar_items TO authenticated;
GRANT ALL ON public.roadmap_grammar_items TO service_role;
ALTER TABLE public.roadmap_grammar_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "authenticated read roadmap grammar" ON public.roadmap_grammar_items
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin insert roadmap grammar" ON public.roadmap_grammar_items
  FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "admin update roadmap grammar" ON public.roadmap_grammar_items
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "admin delete roadmap grammar" ON public.roadmap_grammar_items
  FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.roadmap_grammar_overrides (
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  item_key text NOT NULL REFERENCES public.roadmap_grammar_items(item_key) ON DELETE CASCADE,
  text text NOT NULL,
  grammar_review_id uuid REFERENCES public.grammar_reviews(id) ON DELETE SET NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, item_key)
);

CREATE INDEX roadmap_grammar_overrides_item_idx ON public.roadmap_grammar_overrides (item_key);
CREATE INDEX roadmap_grammar_overrides_review_idx ON public.roadmap_grammar_overrides (grammar_review_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_grammar_overrides TO authenticated;
GRANT ALL ON public.roadmap_grammar_overrides TO service_role;
ALTER TABLE public.roadmap_grammar_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "read roadmap grammar overrides" ON public.roadmap_grammar_overrides
  FOR SELECT TO authenticated
  USING (student_id = (select public.current_student_id()) OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "admin insert roadmap grammar overrides" ON public.roadmap_grammar_overrides
  FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "admin update roadmap grammar overrides" ON public.roadmap_grammar_overrides
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "admin delete roadmap grammar overrides" ON public.roadmap_grammar_overrides
  FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

INSERT INTO public.roadmap_grammar_items (item_key, stage_key, text, position) VALUES
  ('s6.1.0', 's6', 'Countable nouns', 0),
  ('s6.1.1', 's6', 'Uncountable nouns', 1),
  ('s6.1.2', 's6', 'some / any', 2),
  ('s6.1.3', 's6', 'much / many', 3),
  ('s6.1.4', 's6', 'a lot of', 4),
  ('s6.1.5', 's6', 'a few / a little' || chr(11) || ' Expressões de quantidade', 5),
  ('s9.0.0', 's9', 'be going to', 0),
  ('s9.0.1', 's9', 'Affirmative forms', 1),
  ('s9.0.2', 's9', 'Negative forms', 2),
  ('s9.0.3', 's9', 'Questions', 3),
  ('s9.0.4', 's9', 'Future time expressions', 4),
  ('final.0.0', 'final', 'Consigo falar sobre presente, passado e futuro.', 0),
  ('final.0.1', 'final', 'Consigo diferenciar Past Simple e Past Continuous.', 1),
  ('final.0.2', 'final', 'Consigo formar perguntas com maior independência.', 2),
  ('final.0.3', 'final', 'Consigo utilizar quantifiers adequadamente.', 3),
  ('final.0.4', 'final', 'Consigo fazer comparações.', 4),
  ('final.0.5', 'final', 'Consigo construir frases condicionais trabalhadas durante o curso.', 5),
  ('final.0.6', 'final', 'Consigo conectar ideias usando estruturas como because e so.', 6);

ALTER TABLE public.homework ADD COLUMN sent_date date NOT NULL DEFAULT current_date;
UPDATE public.homework SET sent_date = lesson_date;
CREATE INDEX homework_student_sent_date_idx ON public.homework (student_id, sent_date, due_date);