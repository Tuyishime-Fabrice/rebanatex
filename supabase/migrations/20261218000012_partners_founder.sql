-- =============================================================================
-- RE-BANATEX — Partners shown in the design's logo strip, and the About page's
-- founder story. Partners are added as drafts: an administrator confirms each
-- one (Verified, then Published) in Dashboard → Content library → Partners,
-- because partner claims may only be published once verified. The logos and
-- the founder portrait are placed by `npm run content:import-design`.
-- =============================================================================

insert into public.partners (name, kind, sort_order, is_verified, is_published)
select p.name, 'partner', p.sort_order, false, false
from (
  values
    ('Inkomoko', 1),
    ('UNDP', 2),
    ('Ministry of ICT and Innovation (Republic of Rwanda)', 3),
    ('Humana People to People', 4),
    ('Mazi Clothing', 5),
    ('Mastercard Foundation', 6),
    ('UniPod (University of Rwanda)', 7),
    ('SIMcubator', 8),
    ('Ministry of Youth and Arts (Republic of Rwanda)', 9),
    ('LuxDev (Luxembourg Development Agency)', 10),
    ('Hanga PitchFest', 11),
    ('Rwanda Polytechnic', 12)
) as p (name, sort_order)
where not exists (select 1 from public.partners existing where lower(existing.name) = lower(p.name));

-- About: "Our founder story". The design's biography is placeholder text, so
-- only the name is filled in; staff add the story in the dashboard.
with sec (key, layout, sort_order, eyebrow, heading) as (
  values ('founder', 'image-text', 2, 'Our founder story', 'Jonathan Shauri Kalibatha')
),
pg as (select id from public.pages where key = 'about'),
inserted as (
  insert into public.page_sections (page_id, key, layout, sort_order)
  select pg.id, sec.key, sec.layout, sec.sort_order from sec, pg
  on conflict (page_id, key) do nothing
  returning id, key
)
insert into public.page_section_translations (section_id, locale, eyebrow, heading, image_alt)
select i.id, 'en', s.eyebrow, s.heading, 'Jonathan Shauri Kalibatha, founder of RE-BANATEX'
from inserted i join sec s using (key);
