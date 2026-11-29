
CREATE TYPE public.app_role AS ENUM ('admin','student');
CREATE TYPE public.lesson_status AS ENUM ('agendada','dada','falta','remarcada');
CREATE TYPE public.payment_status AS ENUM ('pago','pendente');
CREATE TYPE public.payment_method AS ENUM ('pix','cartao','boleto','transferencia');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own profile readable" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  level text NOT NULL DEFAULT 'A1',
  schedule jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX students_user_id_idx ON public.students(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.current_student_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.students WHERE user_id = auth.uid() LIMIT 1
$$;

CREATE POLICY "admin all students" ON public.students FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student reads self" ON public.students FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.lesson_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  position int NOT NULL DEFAULT 0
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_types TO authenticated;
GRANT ALL ON public.lesson_types TO service_role;
ALTER TABLE public.lesson_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read lesson types" ON public.lesson_types FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin lesson types" ON public.lesson_types FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  lesson_date date NOT NULL,
  start_time time NOT NULL DEFAULT '18:00',
  status public.lesson_status NOT NULL DEFAULT 'agendada',
  lesson_type_id uuid REFERENCES public.lesson_types(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, lesson_date, start_time)
);
CREATE INDEX lessons_student_date_idx ON public.lessons(student_id, lesson_date);
CREATE INDEX lessons_type_idx ON public.lessons(lesson_type_id);

CREATE TABLE public.lesson_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title text NOT NULL,
  url text,
  file_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lesson_materials_lesson_idx ON public.lesson_materials(lesson_id);
CREATE INDEX lesson_materials_student_idx ON public.lesson_materials(student_id);

CREATE TABLE public.homework (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  lesson_date date NOT NULL,
  title text NOT NULL,
  doc_url text,
  due_date date NOT NULL,
  done boolean NOT NULL DEFAULT false,
  done_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX homework_student_idx ON public.homework(student_id, due_date);

CREATE TABLE public.words (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  word text NOT NULL,
  translation text NOT NULL,
  lesson_date date NOT NULL,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX words_student_idx ON public.words(student_id, lesson_date);
CREATE INDEX words_lesson_idx ON public.words(lesson_id);

CREATE TABLE public.word_progress (
  word_id uuid PRIMARY KEY REFERENCES public.words(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  known_count int NOT NULL DEFAULT 0,
  unknown_count int NOT NULL DEFAULT 0,
  streak int NOT NULL DEFAULT 0,
  last_reviewed timestamptz
);
CREATE INDEX word_progress_student_idx ON public.word_progress(student_id);

CREATE TABLE public.grammar_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level text NOT NULL CHECK (level IN ('A1','A2','B1','B2','C1')),
  title text NOT NULL,
  topic text NOT NULL,
  content text NOT NULL DEFAULT '',
  link_url text,
  file_path text,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX grammar_reviews_level_idx ON public.grammar_reviews(level, position);

CREATE TABLE public.student_grammar_levels (
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  level text NOT NULL CHECK (level IN ('A1','A2','B1','B2','C1')),
  PRIMARY KEY (student_id, level)
);

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  ref_month date NOT NULL,
  amount numeric(10,2) NOT NULL,
  due_date date NOT NULL,
  method public.payment_method NOT NULL DEFAULT 'pix',
  status public.payment_status NOT NULL DEFAULT 'pendente',
  paid_at date,
  invoice_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payments_student_idx ON public.payments(student_id, due_date);

CREATE TABLE public.contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Contrato de prestação de serviços',
  signed_at date NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  amount numeric(10,2) NOT NULL,
  file_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contracts_student_idx ON public.contracts(student_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lessons, public.lesson_materials, public.homework, public.words, public.word_progress, public.grammar_reviews, public.student_grammar_levels, public.payments, public.contracts TO authenticated;
GRANT ALL ON public.lessons, public.lesson_materials, public.homework, public.words, public.word_progress, public.grammar_reviews, public.student_grammar_levels, public.payments, public.contracts TO service_role;

ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.word_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grammar_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_grammar_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin all" ON public.lessons FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own" ON public.lessons FOR SELECT TO authenticated USING (student_id = public.current_student_id());
CREATE POLICY "admin all" ON public.lesson_materials FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own" ON public.lesson_materials FOR SELECT TO authenticated USING (student_id = public.current_student_id());
CREATE POLICY "admin all" ON public.homework FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own" ON public.homework FOR SELECT TO authenticated USING (student_id = public.current_student_id());
CREATE POLICY "admin all" ON public.words FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own" ON public.words FOR SELECT TO authenticated USING (student_id = public.current_student_id());
CREATE POLICY "admin all" ON public.word_progress FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own" ON public.word_progress FOR SELECT TO authenticated USING (student_id = public.current_student_id());
CREATE POLICY "student insert own" ON public.word_progress FOR INSERT TO authenticated WITH CHECK (student_id = public.current_student_id() AND EXISTS (SELECT 1 FROM public.words w WHERE w.id = word_id AND w.student_id = public.current_student_id()));
CREATE POLICY "student update own" ON public.word_progress FOR UPDATE TO authenticated USING (student_id = public.current_student_id()) WITH CHECK (student_id = public.current_student_id());
CREATE POLICY "admin all" ON public.student_grammar_levels FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own" ON public.student_grammar_levels FOR SELECT TO authenticated USING (student_id = public.current_student_id());
CREATE POLICY "admin all" ON public.grammar_reviews FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read unlocked" ON public.grammar_reviews FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.student_grammar_levels l WHERE l.student_id = public.current_student_id() AND l.level = grammar_reviews.level));
CREATE POLICY "admin all" ON public.payments FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own" ON public.payments FOR SELECT TO authenticated USING (student_id = public.current_student_id());
CREATE POLICY "admin all" ON public.contracts FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own" ON public.contracts FOR SELECT TO authenticated USING (student_id = public.current_student_id());

-- Student marks homework done (only that column)
CREATE OR REPLACE FUNCTION public.set_homework_done(_id uuid, _done boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.homework SET done = _done, done_at = CASE WHEN _done THEN now() ELSE NULL END
  WHERE id = _id AND (student_id = public.current_student_id() OR public.has_role(auth.uid(),'admin'));
  IF NOT FOUND THEN RAISE EXCEPTION 'not allowed'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.set_homework_done(uuid, boolean) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.set_homework_done(uuid, boolean) TO authenticated;

INSERT INTO public.lesson_types (name, position) VALUES
 ('Conversation',1),('Grammar',2),('Listening',3),('Reading',4),('Writing',5),('Review',6),('Test',7);
