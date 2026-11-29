
CREATE POLICY "admin manage files" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'files' AND public.has_role(auth.uid(),'admin'))
  WITH CHECK (bucket_id = 'files' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "student read own files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'files' AND (storage.foldername(name))[1] = public.current_student_id()::text);
CREATE POLICY "student read grammar files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'files' AND (storage.foldername(name))[1] = 'grammar');
