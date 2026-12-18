-- =============================================================================
-- RE-BANATEX — Website content moves into the code.
--
-- Page text, sections, menus, company details, process steps, values, team,
-- partners, testimonials, services, FAQs, milestones and impact figures now
-- live in src/content (with photos in public/images), so the website renders
-- in full without a database. The database keeps what changes day to day:
-- products and categories, orders and inquiries, contact messages, factory
-- visits, newsletter sign-ups, news, gallery, jobs and applications, staff.
-- Form notifications go to the NOTIFICATION_EMAIL environment variable.
-- =============================================================================

drop table if exists
  public.site_settings_translations,
  public.site_settings,
  public.navigation_item_translations,
  public.navigation_items,
  public.page_section_translations,
  public.page_sections,
  public.page_translations,
  public.pages,
  public.process_step_translations,
  public.process_steps,
  public.company_value_translations,
  public.company_values,
  public.milestone_translations,
  public.milestones,
  public.team_member_translations,
  public.team_members,
  public.impact_metric_translations,
  public.impact_metrics,
  public.business_service_translations,
  public.business_services,
  public.faq_translations,
  public.faqs,
  public.testimonial_translations,
  public.testimonials,
  public.partner_translations,
  public.partners
cascade;

-- Trigger functions that only served the tables above.
drop function if exists public.reset_metric_verification();
drop function if exists public.guard_verification();
