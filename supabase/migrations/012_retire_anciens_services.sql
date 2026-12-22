-- 012 — Retire du site les anciens services de départ (KONSTRIVAL, ODTHAN Business).
-- Non destructif : les lignes sont dépubliées et désactivées, donc invisibles du public, mais restent consultables
-- et réactivables depuis Administration → Services. Les demandes et l'historique associés sont conservés.
update public.services
   set status = 'unpublished', is_active = false, is_featured = false
 where slug in ('konstrival', 'odthan-business');
