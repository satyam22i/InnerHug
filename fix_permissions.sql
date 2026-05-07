-- Explicitly grant privileges to the roles used by Supabase
GRANT ALL ON TABLE public.organizations TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.organizations TO anon, authenticated;

-- Add a policy to allow inserts (since the Next.js API route already handles security)
CREATE POLICY "Allow API to insert organizations" 
ON public.organizations 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow API to update organizations" 
ON public.organizations 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow API to delete organizations" 
ON public.organizations 
FOR DELETE 
USING (true);
