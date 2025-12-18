-- Fix profiles table RLS policy to restrict public access
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

CREATE POLICY "Users can view relevant profiles" ON public.profiles
FOR SELECT USING (
  auth.uid() = id OR  -- Own profile
  EXISTS (
    SELECT 1 FROM public.errands 
    WHERE (tasker_id = auth.uid() AND assigned_doer_id = profiles.id)
       OR (assigned_doer_id = auth.uid() AND tasker_id = profiles.id)
  ) OR
  EXISTS (
    SELECT 1 FROM public.chats
    WHERE (tasker_id = auth.uid() AND doer_id = profiles.id)
       OR (doer_id = auth.uid() AND tasker_id = profiles.id)
  )
);

-- Fix applications table RLS policy to restrict public access
DROP POLICY IF EXISTS "Anyone can view applications" ON public.applications;

CREATE POLICY "Doers can view own applications" ON public.applications
FOR SELECT USING (
  auth.uid() = doer_id
);

CREATE POLICY "Taskers can view applications for their errands" ON public.applications
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.errands
    WHERE errands.id = applications.errand_id
      AND errands.tasker_id = auth.uid()
  )
);