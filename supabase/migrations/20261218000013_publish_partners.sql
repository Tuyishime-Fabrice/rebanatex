-- =============================================================================
-- RE-BANATEX confirmed on 18 December 2026 that all 12 partners in the
-- design's logo strip are verified, and asked for them to be published.
-- Only those named drafts change; a partner already published, or removed, is
-- left as it is.
-- =============================================================================

update public.partners
set is_verified = true,
    is_published = true
where kind = 'partner'
  and not is_verified
  and not is_published
  and name in (
    'Inkomoko',
    'UNDP',
    'Ministry of ICT and Innovation (Republic of Rwanda)',
    'Humana People to People',
    'Mazi Clothing',
    'Mastercard Foundation',
    'UniPod (University of Rwanda)',
    'SIMcubator',
    'Ministry of Youth and Arts (Republic of Rwanda)',
    'LuxDev (Luxembourg Development Agency)',
    'Hanga PitchFest',
    'Rwanda Polytechnic'
  );
