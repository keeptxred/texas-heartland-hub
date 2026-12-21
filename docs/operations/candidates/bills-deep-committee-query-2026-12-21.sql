-- Draft candidate only: no production DDL until separately authorized.
CREATE FUNCTION public.ktr_bill_deep_committee_page(p_chamber text, p_offset integer)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public
AS $function$
DECLARE
  result jsonb;
BEGIN
  IF p_chamber IS NULL OR p_chamber NOT IN ('house', 'senate')
     OR p_offset IS NULL OR p_offset < 480 OR p_offset % 24 <> 0 THEN
    RAISE EXCEPTION 'Invalid deep committee page' USING ERRCODE = '22023';
  END IF;
  WITH matching AS MATERIALIZED (
    SELECT b.id, b.last_action_date
    FROM public.bills AS b
    WHERE b.is_active = true
      AND b.chamber = p_chamber
      AND b.current_status_code IN ('in-committee', 'referred-to-committee', 'scheduled-for-hearing', 'reported-from-committee')
      AND b.bill_type IN ('hb', 'sb')
  ), page AS MATERIALIZED (
    SELECT id, last_action_date FROM matching
    ORDER BY last_action_date DESC NULLS LAST, id ASC
    LIMIT 24 OFFSET p_offset
  )
  SELECT jsonb_build_object(
    'count', (SELECT count(*) FROM matching),
    'bills', (
      SELECT coalesce(jsonb_agg(to_jsonb(projected) ORDER BY projected.last_action_date DESC NULLS LAST, projected.id ASC), '[]'::jsonb)
      FROM (
        SELECT b.id, b.legislature_number, b.session_code, b.bill_type, b.bill_number, b.bill_identifier,
          b.chamber, b.caption, b.current_status_code, b.current_status_label, b.last_action_date,
          b.became_law, b.last_synced_at
        FROM page p JOIN public.bills b ON b.id = p.id
      ) projected
    )
  ) INTO result;
  RETURN result;
END;
$function$;
REVOKE ALL ON FUNCTION public.ktr_bill_deep_committee_page(text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ktr_bill_deep_committee_page(text, integer) TO anon, authenticated;

