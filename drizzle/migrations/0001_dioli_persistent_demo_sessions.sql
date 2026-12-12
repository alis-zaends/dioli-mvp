CREATE TABLE public.demo_study_access (token_hash text PRIMARY KEY, student_id uuid NOT NULL REFERENCES public.student_profiles(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL DEFAULT now() + interval '30 days');
GRANT ALL ON public.demo_study_access TO service_role;
ALTER TABLE public.demo_study_access ENABLE ROW LEVEL SECURITY;
CREATE INDEX demo_study_access_student_idx ON public.demo_study_access(student_id);
ALTER TABLE public.study_sessions ADD COLUMN subject text NOT NULL DEFAULT '', ADD COLUMN started_at timestamptz NOT NULL DEFAULT now(), ADD COLUMN finished_at timestamptz, ADD COLUMN elapsed_seconds integer NOT NULL DEFAULT 0, ADD COLUMN running_since timestamptz, ADD COLUMN actual_minutes numeric, ADD COLUMN fulfillment boolean, ADD COLUMN recommendation text, ADD COLUMN rescue_mode boolean, ADD COLUMN verification_error text, ADD COLUMN verification_attempt uuid, ADD COLUMN verification_started_at timestamptz;
CREATE UNIQUE INDEX study_sessions_one_active_demo_idx ON public.study_sessions(student_id) WHERE status = 'active';
CREATE INDEX study_sessions_student_created_idx ON public.study_sessions(student_id, created_at DESC);
CREATE OR REPLACE FUNCTION public.dioli_timer_action(p_student uuid, p_session uuid, p_action text) RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
DECLARE s public.study_sessions; elapsed integer;
BEGIN
 SELECT * INTO s FROM public.study_sessions WHERE id=p_session AND student_id=p_student FOR UPDATE;
 IF NOT FOUND OR s.status <> 'active' THEN RAISE EXCEPTION 'Session not active'; END IF;
 elapsed := s.elapsed_seconds + CASE WHEN s.running_since IS NULL THEN 0 ELSE greatest(0, least(s.duration_minutes*60-s.elapsed_seconds, floor(extract(epoch FROM (now()-s.running_since)))::integer)) END;
 IF p_action='pause' THEN UPDATE public.study_sessions SET elapsed_seconds=elapsed, running_since=NULL WHERE id=s.id;
 ELSIF p_action='resume' THEN UPDATE public.study_sessions SET running_since=CASE WHEN elapsed < s.duration_minutes*60 THEN coalesce(s.running_since,now()) ELSE NULL END, elapsed_seconds=CASE WHEN elapsed >= s.duration_minutes*60 THEN elapsed ELSE s.elapsed_seconds END WHERE id=s.id;
 ELSIF p_action='reset' THEN UPDATE public.study_sessions SET elapsed_seconds=0,running_since=NULL WHERE id=s.id;
 ELSE RAISE EXCEPTION 'Invalid timer action'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.dioli_finish_session(p_student uuid,p_session uuid,p_answers text,p_evidence text) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE s public.study_sessions; elapsed integer;
BEGIN
 SELECT * INTO s FROM public.study_sessions WHERE id=p_session AND student_id=p_student FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Session not found'; END IF;
 IF s.status <> 'active' THEN RETURN; END IF;
 elapsed := s.elapsed_seconds + CASE WHEN s.running_since IS NULL THEN 0 ELSE greatest(0,least(s.duration_minutes*60-s.elapsed_seconds,floor(extract(epoch FROM (now()-s.running_since)))::integer)) END;
 UPDATE public.study_sessions SET finished_at=now(),elapsed_seconds=elapsed,actual_minutes=round(elapsed::numeric/60,2),running_since=NULL,answers=p_answers,evidence_path=nullif(p_evidence,''),status='pending_verification' WHERE id=s.id;
END $$;
CREATE OR REPLACE FUNCTION public.dioli_claim_verification(p_student uuid,p_session uuid,p_attempt uuid) RETURNS boolean LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 UPDATE public.study_sessions SET status='verifying',verification_attempt=p_attempt,verification_started_at=now(),verification_error=NULL WHERE id=p_session AND student_id=p_student AND (status='pending_verification' OR (status='verifying' AND verification_started_at < now()-interval '60 seconds'));
 RETURN FOUND;
END $$;
CREATE OR REPLACE FUNCTION public.dioli_complete_verification(p_student uuid,p_session uuid,p_attempt uuid,p_fulfillment boolean,p_recommendation text,p_rescue boolean,p_points integer,p_experience integer) RETURNS boolean LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 UPDATE public.study_sessions SET status=CASE WHEN p_fulfillment THEN 'fulfilled' ELSE 'unfulfilled' END,fulfillment=p_fulfillment,recommendation=p_recommendation,rescue_mode=p_rescue,verification_message=p_recommendation,verification_error=NULL WHERE id=p_session AND student_id=p_student AND status='verifying' AND verification_attempt=p_attempt;
 IF NOT FOUND THEN RETURN false; END IF;
 IF p_fulfillment THEN INSERT INTO public.session_rewards(session_id,points,experience) VALUES(p_session,p_points,p_experience) ON CONFLICT(session_id) DO NOTHING; END IF;
 RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.dioli_study_progress(p_student uuid) RETURNS jsonb LANGUAGE sql STABLE SET search_path=public AS $$
 SELECT jsonb_build_object('completed',(SELECT count(*) FROM public.study_sessions WHERE student_id=p_student AND finished_at IS NOT NULL),'points',coalesce((SELECT sum(r.points) FROM public.session_rewards r JOIN public.study_sessions s ON s.id=r.session_id WHERE s.student_id=p_student),0),'experience',coalesce((SELECT sum(r.experience) FROM public.session_rewards r JOIN public.study_sessions s ON s.id=r.session_id WHERE s.student_id=p_student),0),'days',coalesce((SELECT jsonb_agg(d.study_date) FROM (SELECT DISTINCT to_char(finished_at AT TIME ZONE 'UTC','YYYY-MM-DD') AS study_date FROM public.study_sessions WHERE student_id=p_student AND status='fulfilled' AND finished_at >= now()-interval '366 days') d),'[]'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.dioli_timer_action(uuid,uuid,text),public.dioli_finish_session(uuid,uuid,text,text),public.dioli_claim_verification(uuid,uuid,uuid),public.dioli_complete_verification(uuid,uuid,uuid,boolean,text,boolean,integer,integer),public.dioli_study_progress(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.dioli_timer_action(uuid,uuid,text),public.dioli_finish_session(uuid,uuid,text,text),public.dioli_claim_verification(uuid,uuid,uuid),public.dioli_complete_verification(uuid,uuid,uuid,boolean,text,boolean,integer,integer),public.dioli_study_progress(uuid) TO service_role;