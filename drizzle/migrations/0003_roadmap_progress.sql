CREATE TABLE public.roadmap_progress (
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  item_key text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, item_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_progress TO authenticated;
GRANT ALL ON public.roadmap_progress TO service_role;
ALTER TABLE public.roadmap_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin all" ON public.roadmap_progress FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "student read own" ON public.roadmap_progress FOR SELECT TO authenticated
  USING (student_id = public.current_student_id());

CREATE TABLE public.roadmap_stage_status (
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  stage_key text NOT NULL,
  status text NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started','in_progress','completed','review')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, stage_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roadmap_stage_status TO authenticated;
GRANT ALL ON public.roadmap_stage_status TO service_role;
ALTER TABLE public.roadmap_stage_status ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin all" ON public.roadmap_stage_status FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "student read own" ON public.roadmap_stage_status FOR SELECT TO authenticated
  USING (student_id = public.current_student_id());

CREATE OR REPLACE FUNCTION public.set_roadmap_item(_student_id uuid, _item_key text, _done boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR _student_id = public.current_student_id()) THEN
    RAISE EXCEPTION 'not allowed';
  END IF;
  INSERT INTO public.roadmap_progress(student_id, item_key, done, updated_at)
  VALUES (_student_id, left(_item_key, 100), _done, now())
  ON CONFLICT (student_id, item_key) DO UPDATE SET done = EXCLUDED.done, updated_at = now();
END $$;

CREATE OR REPLACE FUNCTION public.set_roadmap_stage(_student_id uuid, _stage_key text, _status text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR _student_id = public.current_student_id()) THEN
    RAISE EXCEPTION 'not allowed';
  END IF;
  INSERT INTO public.roadmap_stage_status(student_id, stage_key, status, updated_at)
  VALUES (_student_id, left(_stage_key, 50), _status, now())
  ON CONFLICT (student_id, stage_key) DO UPDATE SET status = EXCLUDED.status, updated_at = now();
END $$;
REVOKE EXECUTE ON FUNCTION public.set_roadmap_item(uuid, text, boolean) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.set_roadmap_stage(uuid, text, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.set_roadmap_item(uuid, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_roadmap_stage(uuid, text, text) TO authenticated;