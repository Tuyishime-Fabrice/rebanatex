
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "activity_log": {
                  Row: {
                    "action": string,"actor_id": string | null,"created_at": string,"entity_id": string | null,"entity_type": string,"id": number,"metadata": NonNullable<Json>,"summary": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"created_at"?: string,"entity_id"?: string | null,"entity_type": string,"id"?: never,"metadata"?: NonNullable<Json>,"summary": string
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"created_at"?: string,"entity_id"?: string | null,"entity_type"?: string,"id"?: never,"metadata"?: NonNullable<Json>,"summary"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "activity_log_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"contact_messages": {
                  Row: {
                    "consent_given": boolean,"created_at": string,"email": string,"full_name": string,"handled_by": string | null,"id": string,"internal_notes": string | null,"ip_hash": string | null,"locale": string | null,"message": string,"phone": string | null,"replied_at": string | null,"status": Database["public"]['Enums']["message_status"],"subject": string,"updated_at": string,"user_agent": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "consent_given": boolean,"created_at"?: string,"email": string,"full_name": string,"handled_by"?: string | null,"id"?: string,"internal_notes"?: string | null,"ip_hash"?: string | null,"locale"?: string | null,"message": string,"phone"?: string | null,"replied_at"?: string | null,"status"?: Database["public"]['Enums']["message_status"],"subject": string,"updated_at"?: string,"user_agent"?: string | null
                  }
                  Update: {
                    "consent_given"?: boolean,"created_at"?: string,"email"?: string,"full_name"?: string,"handled_by"?: string | null,"id"?: string,"internal_notes"?: string | null,"ip_hash"?: string | null,"locale"?: string | null,"message"?: string,"phone"?: string | null,"replied_at"?: string | null,"status"?: Database["public"]['Enums']["message_status"],"subject"?: string,"updated_at"?: string,"user_agent"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "contact_messages_handled_by_fkey"
      columns: ["handled_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contact_messages_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    }
                  ]
                },"gallery_item_translations": {
                  Row: {
                    "alt_text": string,"caption": string | null,"item_id": string,"locale": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt_text": string,"caption"?: string | null,"item_id": string,"locale": string,"updated_at"?: string
                  }
                  Update: {
                    "alt_text"?: string,"caption"?: string | null,"item_id"?: string,"locale"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "gallery_item_translations_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "gallery_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gallery_item_translations_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    }
                  ]
                },"gallery_items": {
                  Row: {
                    "category": Database["public"]['Enums']["gallery_category"],"created_at": string,"height": number | null,"id": string,"image_path": string,"is_featured": boolean,"is_published": boolean,"sort_order": number,"taken_on": string | null,"updated_at": string,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "category": Database["public"]['Enums']["gallery_category"],"created_at"?: string,"height"?: number | null,"id"?: string,"image_path": string,"is_featured"?: boolean,"is_published"?: boolean,"sort_order"?: number,"taken_on"?: string | null,"updated_at"?: string,"width"?: number | null
                  }
                  Update: {
                    "category"?: Database["public"]['Enums']["gallery_category"],"created_at"?: string,"height"?: number | null,"id"?: string,"image_path"?: string,"is_featured"?: boolean,"is_published"?: boolean,"sort_order"?: number,"taken_on"?: string | null,"updated_at"?: string,"width"?: number | null
                  }
                  Relationships: [
                    
                  ]
                },"inquiries": {
                  Row: {
                    "assigned_to": string | null,"budget_range": string | null,"city": string | null,"closed_at": string | null,"company_name": string | null,"consent_given": boolean,"country": string | null,"created_at": string,"email": string,"full_name": string,"id": string,"ip_hash": string | null,"job_title": string | null,"last_contacted_at": string | null,"locale": string | null,"message": string,"phone": string | null,"preferred_contact": Database["public"]['Enums']["contact_channel"],"product_id": string | null,"quantity_estimate": string | null,"reference": string,"source_path": string | null,"status": Database["public"]['Enums']["inquiry_status"],"timeline": string | null,"type": Database["public"]['Enums']["inquiry_type"],"updated_at": string,"user_agent": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_to"?: string | null,"budget_range"?: string | null,"city"?: string | null,"closed_at"?: string | null,"company_name"?: string | null,"consent_given": boolean,"country"?: string | null,"created_at"?: string,"email": string,"full_name": string,"id"?: string,"ip_hash"?: string | null,"job_title"?: string | null,"last_contacted_at"?: string | null,"locale"?: string | null,"message": string,"phone"?: string | null,"preferred_contact"?: Database["public"]['Enums']["contact_channel"],"product_id"?: string | null,"quantity_estimate"?: string | null,"reference"?: string,"source_path"?: string | null,"status"?: Database["public"]['Enums']["inquiry_status"],"timeline"?: string | null,"type": Database["public"]['Enums']["inquiry_type"],"updated_at"?: string,"user_agent"?: string | null
                  }
                  Update: {
                    "assigned_to"?: string | null,"budget_range"?: string | null,"city"?: string | null,"closed_at"?: string | null,"company_name"?: string | null,"consent_given"?: boolean,"country"?: string | null,"created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"ip_hash"?: string | null,"job_title"?: string | null,"last_contacted_at"?: string | null,"locale"?: string | null,"message"?: string,"phone"?: string | null,"preferred_contact"?: Database["public"]['Enums']["contact_channel"],"product_id"?: string | null,"quantity_estimate"?: string | null,"reference"?: string,"source_path"?: string | null,"status"?: Database["public"]['Enums']["inquiry_status"],"timeline"?: string | null,"type"?: Database["public"]['Enums']["inquiry_type"],"updated_at"?: string,"user_agent"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiries_assigned_to_fkey"
      columns: ["assigned_to"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiries_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "inquiries_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"inquiry_follow_ups": {
                  Row: {
                    "action": string,"completed_at": string | null,"created_at": string,"created_by": string | null,"due_on": string | null,"id": string,"inquiry_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"completed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"due_on"?: string | null,"id"?: string,"inquiry_id": string,"updated_at"?: string
                  }
                  Update: {
                    "action"?: string,"completed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"due_on"?: string | null,"id"?: string,"inquiry_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiry_follow_ups_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiry_follow_ups_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"inquiry_items": {
                  Row: {
                    "created_at": string,"id": string,"inquiry_id": string,"notes": string | null,"product_id": string | null,"product_name_snapshot": string,"quantity": number | null,"unit": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"inquiry_id": string,"notes"?: string | null,"product_id"?: string | null,"product_name_snapshot": string,"quantity"?: number | null,"unit"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"inquiry_id"?: string,"notes"?: string | null,"product_id"?: string | null,"product_name_snapshot"?: string,"quantity"?: number | null,"unit"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiry_items_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiry_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"inquiry_notes": {
                  Row: {
                    "author_id": string | null,"body": string,"created_at": string,"id": string,"inquiry_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"body": string,"created_at"?: string,"id"?: string,"inquiry_id": string
                  }
                  Update: {
                    "author_id"?: string | null,"body"?: string,"created_at"?: string,"id"?: string,"inquiry_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inquiry_notes_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inquiry_notes_inquiry_id_fkey"
      columns: ["inquiry_id"]
isOneToOne: false
      referencedRelation: "inquiries"
      referencedColumns: ["id"]
    }
                  ]
                },"job_application_files": {
                  Row: {
                    "application_id": string,"created_at": string,"id": string,"kind": string,"mime_type": string,"original_name": string,"size_bytes": number,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "application_id": string,"created_at"?: string,"id"?: string,"kind": string,"mime_type": string,"original_name": string,"size_bytes": number,"storage_path": string
                  }
                  Update: {
                    "application_id"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"mime_type"?: string,"original_name"?: string,"size_bytes"?: number,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_application_files_application_id_fkey"
      columns: ["application_id"]
isOneToOne: false
      referencedRelation: "job_applications"
      referencedColumns: ["id"]
    }
                  ]
                },"job_applications": {
                  Row: {
                    "consent_given": boolean,"cover_letter": string | null,"created_at": string,"email": string,"full_name": string,"id": string,"ip_hash": string | null,"job_opening_id": string,"linkedin_url": string | null,"locale": string | null,"location": string | null,"phone": string,"portfolio_url": string | null,"reference": string,"reviewed_by": string | null,"reviewer_notes": string | null,"status": Database["public"]['Enums']["application_status"],"updated_at": string,"user_agent": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "consent_given": boolean,"cover_letter"?: string | null,"created_at"?: string,"email": string,"full_name": string,"id"?: string,"ip_hash"?: string | null,"job_opening_id": string,"linkedin_url"?: string | null,"locale"?: string | null,"location"?: string | null,"phone": string,"portfolio_url"?: string | null,"reference"?: string,"reviewed_by"?: string | null,"reviewer_notes"?: string | null,"status"?: Database["public"]['Enums']["application_status"],"updated_at"?: string,"user_agent"?: string | null
                  }
                  Update: {
                    "consent_given"?: boolean,"cover_letter"?: string | null,"created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"ip_hash"?: string | null,"job_opening_id"?: string,"linkedin_url"?: string | null,"locale"?: string | null,"location"?: string | null,"phone"?: string,"portfolio_url"?: string | null,"reference"?: string,"reviewed_by"?: string | null,"reviewer_notes"?: string | null,"status"?: Database["public"]['Enums']["application_status"],"updated_at"?: string,"user_agent"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_applications_job_opening_id_fkey"
      columns: ["job_opening_id"]
isOneToOne: false
      referencedRelation: "job_openings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "job_applications_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "job_applications_reviewed_by_fkey"
      columns: ["reviewed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"job_opening_translations": {
                  Row: {
                    "benefits": string | null,"description": string,"job_opening_id": string,"locale": string,"requirements": string | null,"responsibilities": string | null,"summary": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "benefits"?: string | null,"description": string,"job_opening_id": string,"locale": string,"requirements"?: string | null,"responsibilities"?: string | null,"summary"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "benefits"?: string | null,"description"?: string,"job_opening_id"?: string,"locale"?: string,"requirements"?: string | null,"responsibilities"?: string | null,"summary"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_opening_translations_job_opening_id_fkey"
      columns: ["job_opening_id"]
isOneToOne: false
      referencedRelation: "job_openings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "job_opening_translations_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    }
                  ]
                },"job_openings": {
                  Row: {
                    "application_deadline": string | null,"closed_at": string | null,"created_at": string,"created_by": string | null,"department": string | null,"employment_type": Database["public"]['Enums']["employment_type"],"id": string,"location": string,"positions_count": number,"published_at": string | null,"slug": string,"status": Database["public"]['Enums']["job_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "application_deadline"?: string | null,"closed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"department"?: string | null,"employment_type": Database["public"]['Enums']["employment_type"],"id"?: string,"location"?: string,"positions_count"?: number,"published_at"?: string | null,"slug": string,"status"?: Database["public"]['Enums']["job_status"],"updated_at"?: string
                  }
                  Update: {
                    "application_deadline"?: string | null,"closed_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"department"?: string | null,"employment_type"?: Database["public"]['Enums']["employment_type"],"id"?: string,"location"?: string,"positions_count"?: number,"published_at"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["job_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_openings_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"languages": {
                  Row: {
                    "code": string,"created_at": string,"is_default": boolean,"is_enabled": boolean,"name": string,"native_name": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"is_default"?: boolean,"is_enabled"?: boolean,"name": string,"native_name": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"is_default"?: boolean,"is_enabled"?: boolean,"name"?: string,"native_name"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"media_assets": {
                  Row: {
                    "alt_text": string | null,"bucket": string,"created_at": string,"file_name": string,"height": number | null,"id": string,"mime_type": string,"path": string,"size_bytes": number,"uploaded_by": string | null,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "alt_text"?: string | null,"bucket": string,"created_at"?: string,"file_name": string,"height"?: number | null,"id"?: string,"mime_type": string,"path": string,"size_bytes": number,"uploaded_by"?: string | null,"width"?: number | null
                  }
                  Update: {
                    "alt_text"?: string | null,"bucket"?: string,"created_at"?: string,"file_name"?: string,"height"?: number | null,"id"?: string,"mime_type"?: string,"path"?: string,"size_bytes"?: number,"uploaded_by"?: string | null,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "media_assets_uploaded_by_fkey"
      columns: ["uploaded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"newsletter_subscribers": {
                  Row: {
                    "consent_given": boolean,"created_at": string,"email": string,"id": string,"ip_hash": string | null,"locale": string | null,"source_path": string | null,"unsubscribed_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "consent_given": boolean,"created_at"?: string,"email": string,"id"?: string,"ip_hash"?: string | null,"locale"?: string | null,"source_path"?: string | null,"unsubscribed_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "consent_given"?: boolean,"created_at"?: string,"email"?: string,"id"?: string,"ip_hash"?: string | null,"locale"?: string | null,"source_path"?: string | null,"unsubscribed_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "newsletter_subscribers_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    }
                  ]
                },"post_translations": {
                  Row: {
                    "body": string,"cover_image_alt": string | null,"excerpt": string | null,"locale": string,"meta_description": string | null,"meta_title": string | null,"post_id": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"cover_image_alt"?: string | null,"excerpt"?: string | null,"locale": string,"meta_description"?: string | null,"meta_title"?: string | null,"post_id": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "body"?: string,"cover_image_alt"?: string | null,"excerpt"?: string | null,"locale"?: string,"meta_description"?: string | null,"meta_title"?: string | null,"post_id"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "post_translations_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "post_translations_post_id_fkey"
      columns: ["post_id"]
isOneToOne: false
      referencedRelation: "posts"
      referencedColumns: ["id"]
    }
                  ]
                },"posts": {
                  Row: {
                    "author_id": string | null,"cover_image_path": string | null,"created_at": string,"id": string,"published_at": string | null,"slug": string,"status": Database["public"]['Enums']["publication_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"cover_image_path"?: string | null,"created_at"?: string,"id"?: string,"published_at"?: string | null,"slug": string,"status"?: Database["public"]['Enums']["publication_status"],"updated_at"?: string
                  }
                  Update: {
                    "author_id"?: string | null,"cover_image_path"?: string | null,"created_at"?: string,"id"?: string,"published_at"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["publication_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "posts_author_id_fkey"
      columns: ["author_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"product_categories": {
                  Row: {
                    "created_at": string,"id": string,"image_path": string | null,"is_published": boolean,"parent_id": string | null,"slug": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"image_path"?: string | null,"is_published"?: boolean,"parent_id"?: string | null,"slug": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"image_path"?: string | null,"is_published"?: boolean,"parent_id"?: string | null,"slug"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_categories_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "product_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"product_category_translations": {
                  Row: {
                    "category_id": string,"description": string | null,"locale": string,"meta_description": string | null,"meta_title": string | null,"name": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": string,"description"?: string | null,"locale": string,"meta_description"?: string | null,"meta_title"?: string | null,"name": string,"updated_at"?: string
                  }
                  Update: {
                    "category_id"?: string,"description"?: string | null,"locale"?: string,"meta_description"?: string | null,"meta_title"?: string | null,"name"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_category_translations_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "product_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_category_translations_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    }
                  ]
                },"product_images": {
                  Row: {
                    "alt_text": string | null,"created_at": string,"height": number | null,"id": string,"is_primary": boolean,"product_id": string,"sort_order": number,"storage_path": string,"width": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "alt_text"?: string | null,"created_at"?: string,"height"?: number | null,"id"?: string,"is_primary"?: boolean,"product_id": string,"sort_order"?: number,"storage_path": string,"width"?: number | null
                  }
                  Update: {
                    "alt_text"?: string | null,"created_at"?: string,"height"?: number | null,"id"?: string,"is_primary"?: boolean,"product_id"?: string,"sort_order"?: number,"storage_path"?: string,"width"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_specification_translations": {
                  Row: {
                    "label": string,"locale": string,"specification_id": string,"value": string
                  }
                  ComputedFields: never
                  Insert: {
                    "label": string,"locale": string,"specification_id": string,"value": string
                  }
                  Update: {
                    "label"?: string,"locale"?: string,"specification_id"?: string,"value"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_specification_translations_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "product_specification_translations_specification_id_fkey"
      columns: ["specification_id"]
isOneToOne: false
      referencedRelation: "product_specifications"
      referencedColumns: ["id"]
    }
                  ]
                },"product_specifications": {
                  Row: {
                    "created_at": string,"id": string,"product_id": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"product_id": string,"sort_order"?: number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"product_id"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_specifications_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_translations": {
                  Row: {
                    "care_instructions": string | null,"description": string | null,"highlights": (string)[],"locale": string,"material": string | null,"meta_description": string | null,"meta_title": string | null,"name": string,"product_id": string,"search_vector": unknown,"short_description": string | null,"tags": (string)[],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "care_instructions"?: string | null,"description"?: string | null,"highlights"?: (string)[],"locale": string,"material"?: string | null,"meta_description"?: string | null,"meta_title"?: string | null,"name": string,"product_id": string,"search_vector"?: never,"short_description"?: string | null,"tags"?: (string)[],"updated_at"?: string
                  }
                  Update: {
                    "care_instructions"?: string | null,"description"?: string | null,"highlights"?: (string)[],"locale"?: string,"material"?: string | null,"meta_description"?: string | null,"meta_title"?: string | null,"name"?: string,"product_id"?: string,"search_vector"?: never,"short_description"?: string | null,"tags"?: (string)[],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_translations_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "product_translations_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "availability": Database["public"]['Enums']["product_availability"],"category_id": string | null,"created_at": string,"created_by": string | null,"currency": string,"id": string,"is_featured": boolean,"lead_time_days": number | null,"min_order_quantity": number | null,"price": number | null,"price_type": Database["public"]['Enums']["product_price_type"],"published_at": string | null,"sku": string | null,"slug": string,"sort_order": number,"status": Database["public"]['Enums']["publication_status"],"unit": string | null,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "availability"?: Database["public"]['Enums']["product_availability"],"category_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"id"?: string,"is_featured"?: boolean,"lead_time_days"?: number | null,"min_order_quantity"?: number | null,"price"?: number | null,"price_type"?: Database["public"]['Enums']["product_price_type"],"published_at"?: string | null,"sku"?: string | null,"slug": string,"sort_order"?: number,"status"?: Database["public"]['Enums']["publication_status"],"unit"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "availability"?: Database["public"]['Enums']["product_availability"],"category_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"id"?: string,"is_featured"?: boolean,"lead_time_days"?: number | null,"min_order_quantity"?: number | null,"price"?: number | null,"price_type"?: Database["public"]['Enums']["product_price_type"],"published_at"?: string | null,"sku"?: string | null,"slug"?: string,"sort_order"?: number,"status"?: Database["public"]['Enums']["publication_status"],"unit"?: string | null,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "product_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "products_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "products_updated_by_fkey"
      columns: ["updated_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_path": string | null,"created_at": string,"email": string,"full_name": string | null,"id": string,"is_active": boolean,"last_seen_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"created_at"?: string,"email": string,"full_name"?: string | null,"id": string,"is_active"?: boolean,"last_seen_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "avatar_path"?: string | null,"created_at"?: string,"email"?: string,"full_name"?: string | null,"id"?: string,"is_active"?: boolean,"last_seen_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rate_limits": {
                  Row: {
                    "hits": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hits"?: number,"key": string,"window_start"?: string
                  }
                  Update: {
                    "hits"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"tour_requests": {
                  Row: {
                    "admin_notes": string | null,"alternative_date": string | null,"confirmed_start": string | null,"consent_given": boolean,"created_at": string,"email": string,"full_name": string,"handled_by": string | null,"id": string,"ip_hash": string | null,"locale": string | null,"organization": string | null,"phone": string,"preferred_date": string,"preferred_time": string | null,"purpose": string,"reference": string,"special_requirements": string | null,"status": Database["public"]['Enums']["tour_status"],"updated_at": string,"user_agent": string | null,"visitor_count": number,"visitor_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_notes"?: string | null,"alternative_date"?: string | null,"confirmed_start"?: string | null,"consent_given": boolean,"created_at"?: string,"email": string,"full_name": string,"handled_by"?: string | null,"id"?: string,"ip_hash"?: string | null,"locale"?: string | null,"organization"?: string | null,"phone": string,"preferred_date": string,"preferred_time"?: string | null,"purpose": string,"reference"?: string,"special_requirements"?: string | null,"status"?: Database["public"]['Enums']["tour_status"],"updated_at"?: string,"user_agent"?: string | null,"visitor_count": number,"visitor_type"?: string
                  }
                  Update: {
                    "admin_notes"?: string | null,"alternative_date"?: string | null,"confirmed_start"?: string | null,"consent_given"?: boolean,"created_at"?: string,"email"?: string,"full_name"?: string,"handled_by"?: string | null,"id"?: string,"ip_hash"?: string | null,"locale"?: string | null,"organization"?: string | null,"phone"?: string,"preferred_date"?: string,"preferred_time"?: string | null,"purpose"?: string,"reference"?: string,"special_requirements"?: string | null,"status"?: Database["public"]['Enums']["tour_status"],"updated_at"?: string,"user_agent"?: string | null,"visitor_count"?: number,"visitor_type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tour_requests_handled_by_fkey"
      columns: ["handled_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "tour_requests_locale_fkey"
      columns: ["locale"]
isOneToOne: false
      referencedRelation: "languages"
      referencedColumns: ["code"]
    }
                  ]
                },"user_roles": {
                  Row: {
                    "created_at": string,"granted_by": string | null,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"granted_by"?: string | null,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"granted_by"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_roles_granted_by_fkey"
      columns: ["granted_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "user_roles_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "can_manage_content":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"can_manage_operations":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"can_manage_recruitment":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"consume_rate_limit":
{ Args: { "p_key": string,"p_max": number,"p_window_seconds": number }; Returns: boolean
                           },
"dashboard_summary":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"has_role":
{ Args: { "required": (Database["public"]['Enums']["app_role"])[] }; Returns: boolean
                           },
"is_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_super_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"job_is_accepting":
{ Args: { "p_job_id": string }; Returns: boolean
                           },
"list_products":
{ Args: { "p_availability"?: Database["public"]['Enums']["product_availability"],"p_category_slug"?: string,"p_fallback"?: string,"p_featured_only"?: boolean,"p_limit"?: number,"p_locale": string,"p_offset"?: number,"p_search"?: string,"p_sort"?: string }; Returns: {
              "availability": Database["public"]['Enums']["product_availability"],"category_name": string,"category_slug": string,"currency": string,"id": string,"image_alt": string,"image_path": string,"is_featured": boolean,"material": string,"name": string,"price": number,"price_type": Database["public"]['Enums']["product_price_type"],"short_description": string,"slug": string,"tags": (string)[],"total_count": number,"unit": string
            }[]
                           },
"next_reference":
{ Args: { "prefix": string,"seq": unknown }; Returns: string
                           },
"product_category_counts":
{ Args: Record<PropertyKey, never>; Returns: {
              "category_slug": string,"product_count": number
            }[]
                           },
"valid_text_list":
{ Args: { "items": (string)[],"max_items": number,"max_length": number }; Returns: boolean
                           }
          }
          Enums: {
            "app_role": "super_admin"|"admin"|"editor"|"hr","application_status": "received"|"under_review"|"shortlisted"|"interview"|"offer"|"hired"|"rejected"|"withdrawn","contact_channel": "email"|"phone"|"whatsapp","employment_type": "full_time"|"part_time"|"contract"|"internship"|"apprenticeship"|"temporary","gallery_category": "production"|"raw_materials"|"manufacturing"|"products"|"events"|"community","inquiry_status": "new"|"contacted"|"in_progress"|"quoted"|"completed"|"closed","inquiry_type": "product"|"quotation"|"wholesale"|"bulk_order"|"custom_product"|"fabric_supply"|"partnership"|"general","job_status": "draft"|"open"|"closed","message_status": "new"|"read"|"replied"|"archived","product_availability": "in_stock"|"made_to_order"|"limited"|"out_of_stock","product_price_type": "fixed"|"from"|"on_request","publication_status": "draft"|"published"|"archived","tour_status": "pending"|"approved"|"rescheduled"|"declined"|"completed"|"cancelled"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "app_role": ["super_admin", "admin", "editor", "hr"],"application_status": ["received", "under_review", "shortlisted", "interview", "offer", "hired", "rejected", "withdrawn"],"contact_channel": ["email", "phone", "whatsapp"],"employment_type": ["full_time", "part_time", "contract", "internship", "apprenticeship", "temporary"],"gallery_category": ["production", "raw_materials", "manufacturing", "products", "events", "community"],"inquiry_status": ["new", "contacted", "in_progress", "quoted", "completed", "closed"],"inquiry_type": ["product", "quotation", "wholesale", "bulk_order", "custom_product", "fabric_supply", "partnership", "general"],"job_status": ["draft", "open", "closed"],"message_status": ["new", "read", "replied", "archived"],"product_availability": ["in_stock", "made_to_order", "limited", "out_of_stock"],"product_price_type": ["fixed", "from", "on_request"],"publication_status": ["draft", "published", "archived"],"tour_status": ["pending", "approved", "rescheduled", "declined", "completed", "cancelled"]
          }
        }
} as const
