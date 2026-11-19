UPDATE storage.buckets
SET file_size_limit = 150000000,
    allowed_mime_types = ARRAY['video/webm', 'video/mp4', 'video/quicktime']
WHERE id = 'academy-recordings';
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.academy_practice_submit(target_program uuid, target_attempt uuid, seconds integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.academy_practice_attempts a SET submitted_at=now(),duration_seconds=seconds
  FROM public.academy_practice_questions q
  WHERE a.id=target_attempt AND a.student_id=auth.uid() AND a.program_id=target_program
    AND q.id=a.question_id AND q.lesson IN (SELECT public.academy_my_lessons(target_program))
    AND a.submitted_at IS NULL AND seconds BETWEEN 1 AND 180
    AND EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id='academy-recordings' AND o.name=a.id::text
      AND COALESCE(o.metadata->>'mimetype','') IN ('video/webm','video/mp4','video/quicktime'));
  IF NOT FOUND AND NOT EXISTS (
    SELECT 1 FROM public.academy_practice_attempts a WHERE a.id=target_attempt AND a.program_id=target_program
    AND a.student_id=auth.uid() AND a.submitted_at IS NOT NULL
  ) THEN RAISE EXCEPTION 'Recording unavailable' USING ERRCODE='22023'; END IF;
END;
$$;

NOTIFY pgrst, 'reload schema';
