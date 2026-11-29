DROP POLICY IF EXISTS "student read grammar files" ON storage.objects;
CREATE POLICY "student read unlocked grammar files" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'files'
  AND (storage.foldername(name))[1] = 'grammar'
  AND EXISTS (
    SELECT 1 FROM public.grammar_reviews g
    JOIN public.student_grammar_levels l ON l.level = g.level
    WHERE g.file_path = storage.objects.name
      AND l.student_id = public.current_student_id()
  )
);