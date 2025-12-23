-- Function to safely increment download count bypassing RLS
CREATE OR REPLACE FUNCTION public.increment_downloads(material_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE public.materials
  SET downloads = downloads + 1
  WHERE id = material_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.increment_downloads(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.increment_downloads(uuid) TO anon;
