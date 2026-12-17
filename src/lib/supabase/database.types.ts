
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
            "admin_profiles": {
                  Row: {
                    "created_at": string,"display_name": string,"id": string,"role": Database["public"]['Enums']["admin_role"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name": string,"id": string,"role"?: Database["public"]['Enums']["admin_role"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string,"id"?: string,"role"?: Database["public"]['Enums']["admin_role"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"certifications": {
                  Row: {
                    "created_at": string,"credential_id": string | null,"credential_url": string | null,"display_order": number,"document_path": string | null,"expiry_date": string | null,"id": string,"image_path": string | null,"issue_date": string,"issuer": string,"name": string,"published_at": string | null,"status": Database["public"]['Enums']["content_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"credential_id"?: string | null,"credential_url"?: string | null,"display_order"?: number,"document_path"?: string | null,"expiry_date"?: string | null,"id"?: string,"image_path"?: string | null,"issue_date": string,"issuer": string,"name": string,"published_at"?: string | null,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"credential_id"?: string | null,"credential_url"?: string | null,"display_order"?: number,"document_path"?: string | null,"expiry_date"?: string | null,"id"?: string,"image_path"?: string | null,"issue_date"?: string,"issuer"?: string,"name"?: string,"published_at"?: string | null,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"contact_messages": {
                  Row: {
                    "created_at": string,"email": string,"id": string,"ip_hash": string,"message": string,"name": string,"read_at": string | null,"status": Database["public"]['Enums']["message_status"],"subject": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string,"id"?: string,"ip_hash": string,"message": string,"name": string,"read_at"?: string | null,"status"?: Database["public"]['Enums']["message_status"],"subject"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"id"?: string,"ip_hash"?: string,"message"?: string,"name"?: string,"read_at"?: string | null,"status"?: Database["public"]['Enums']["message_status"],"subject"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"contact_rate_limits": {
                  Row: {
                    "created_at": string,"hits": number,"ip_hash": string,"updated_at": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"hits"?: number,"ip_hash": string,"updated_at"?: string,"window_start": string
                  }
                  Update: {
                    "created_at"?: string,"hits"?: number,"ip_hash"?: string,"updated_at"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"education": {
                  Row: {
                    "created_at": string,"degree": string,"description": string | null,"display_order": number,"end_date": string | null,"field_of_study": string | null,"grade": string | null,"id": string,"institution": string,"is_current": boolean,"location": string | null,"logo_path": string | null,"published_at": string | null,"start_date": string,"status": Database["public"]['Enums']["content_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"degree": string,"description"?: string | null,"display_order"?: number,"end_date"?: string | null,"field_of_study"?: string | null,"grade"?: string | null,"id"?: string,"institution": string,"is_current"?: boolean,"location"?: string | null,"logo_path"?: string | null,"published_at"?: string | null,"start_date": string,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"degree"?: string,"description"?: string | null,"display_order"?: number,"end_date"?: string | null,"field_of_study"?: string | null,"grade"?: string | null,"id"?: string,"institution"?: string,"is_current"?: boolean,"location"?: string | null,"logo_path"?: string | null,"published_at"?: string | null,"start_date"?: string,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"experience": {
                  Row: {
                    "company": string,"created_at": string,"description": string | null,"display_order": number,"employment_type": Database["public"]['Enums']["employment_type"],"end_date": string | null,"id": string,"is_current": boolean,"location": string | null,"logo_path": string | null,"published_at": string | null,"role": string,"start_date": string,"status": Database["public"]['Enums']["content_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "company": string,"created_at"?: string,"description"?: string | null,"display_order"?: number,"employment_type"?: Database["public"]['Enums']["employment_type"],"end_date"?: string | null,"id"?: string,"is_current"?: boolean,"location"?: string | null,"logo_path"?: string | null,"published_at"?: string | null,"role": string,"start_date": string,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Update: {
                    "company"?: string,"created_at"?: string,"description"?: string | null,"display_order"?: number,"employment_type"?: Database["public"]['Enums']["employment_type"],"end_date"?: string | null,"id"?: string,"is_current"?: boolean,"location"?: string | null,"logo_path"?: string | null,"published_at"?: string | null,"role"?: string,"start_date"?: string,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"login_attempts": {
                  Row: {
                    "created_at": string,"failures": number,"ip_hash": string,"updated_at": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"failures"?: number,"ip_hash": string,"updated_at"?: string,"window_start": string
                  }
                  Update: {
                    "created_at"?: string,"failures"?: number,"ip_hash"?: string,"updated_at"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "admin_id": string | null,"availability_status": string | null,"avatar_path": string | null,"bio": string | null,"created_at": string,"full_name": string,"headline": string,"id": string,"location": string | null,"public_email": string | null,"resume_path": string | null,"singleton": boolean,"tagline": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_id"?: string | null,"availability_status"?: string | null,"avatar_path"?: string | null,"bio"?: string | null,"created_at"?: string,"full_name": string,"headline": string,"id"?: string,"location"?: string | null,"public_email"?: string | null,"resume_path"?: string | null,"singleton"?: boolean,"tagline"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "admin_id"?: string | null,"availability_status"?: string | null,"avatar_path"?: string | null,"bio"?: string | null,"created_at"?: string,"full_name"?: string,"headline"?: string,"id"?: string,"location"?: string | null,"public_email"?: string | null,"resume_path"?: string | null,"singleton"?: boolean,"tagline"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_admin_id_fkey"
      columns: ["admin_id"]
isOneToOne: false
      referencedRelation: "admin_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"project_skills": {
                  Row: {
                    "created_at": string,"display_order": number,"project_id": string,"skill_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_order"?: number,"project_id": string,"skill_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"display_order"?: number,"project_id"?: string,"skill_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_skills_project_id_fkey"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "project_skills_skill_id_fkey"
      columns: ["skill_id"]
isOneToOne: false
      referencedRelation: "skills"
      referencedColumns: ["id"]
    }
                  ]
                },"projects": {
                  Row: {
                    "cover_image_path": string | null,"created_at": string,"description": string | null,"display_order": number,"end_date": string | null,"id": string,"is_featured": boolean,"live_url": string | null,"published_at": string | null,"repo_url": string | null,"slug": string,"start_date": string | null,"status": Database["public"]['Enums']["content_status"],"summary": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cover_image_path"?: string | null,"created_at"?: string,"description"?: string | null,"display_order"?: number,"end_date"?: string | null,"id"?: string,"is_featured"?: boolean,"live_url"?: string | null,"published_at"?: string | null,"repo_url"?: string | null,"slug": string,"start_date"?: string | null,"status"?: Database["public"]['Enums']["content_status"],"summary": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "cover_image_path"?: string | null,"created_at"?: string,"description"?: string | null,"display_order"?: number,"end_date"?: string | null,"id"?: string,"is_featured"?: boolean,"live_url"?: string | null,"published_at"?: string | null,"repo_url"?: string | null,"slug"?: string,"start_date"?: string | null,"status"?: Database["public"]['Enums']["content_status"],"summary"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"services": {
                  Row: {
                    "created_at": string,"description": string,"display_order": number,"icon": string | null,"id": string,"published_at": string | null,"slug": string,"status": Database["public"]['Enums']["content_status"],"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description": string,"display_order"?: number,"icon"?: string | null,"id"?: string,"published_at"?: string | null,"slug": string,"status"?: Database["public"]['Enums']["content_status"],"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"display_order"?: number,"icon"?: string | null,"id"?: string,"published_at"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["content_status"],"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"site_sections": {
                  Row: {
                    "config": NonNullable<Json>,"created_at": string,"display_name": string,"display_order": number,"heading": string | null,"id": string,"is_enabled": boolean,"key": string,"subheading": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "config"?: NonNullable<Json>,"created_at"?: string,"display_name": string,"display_order": number,"heading"?: string | null,"id"?: string,"is_enabled"?: boolean,"key": string,"subheading"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "config"?: NonNullable<Json>,"created_at"?: string,"display_name"?: string,"display_order"?: number,"heading"?: string | null,"id"?: string,"is_enabled"?: boolean,"key"?: string,"subheading"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"site_settings": {
                  Row: {
                    "contact_email": string | null,"created_at": string,"footer_text": string | null,"id": string,"nav_cta_href": string | null,"nav_cta_label": string | null,"og_image_path": string | null,"singleton": boolean,"site_description": string,"site_title": string,"social_links": NonNullable<Json>,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "contact_email"?: string | null,"created_at"?: string,"footer_text"?: string | null,"id"?: string,"nav_cta_href"?: string | null,"nav_cta_label"?: string | null,"og_image_path"?: string | null,"singleton"?: boolean,"site_description": string,"site_title": string,"social_links"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Update: {
                    "contact_email"?: string | null,"created_at"?: string,"footer_text"?: string | null,"id"?: string,"nav_cta_href"?: string | null,"nav_cta_label"?: string | null,"og_image_path"?: string | null,"singleton"?: boolean,"site_description"?: string,"site_title"?: string,"social_links"?: NonNullable<Json>,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"skill_categories": {
                  Row: {
                    "created_at": string,"display_order": number,"id": string,"name": string,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_order"?: number,"id"?: string,"name": string,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"display_order"?: number,"id"?: string,"name"?: string,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"skills": {
                  Row: {
                    "category_id": string,"created_at": string,"display_order": number,"icon": string | null,"id": string,"name": string,"proficiency": number | null,"published_at": string | null,"slug": string,"status": Database["public"]['Enums']["content_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": string,"created_at"?: string,"display_order"?: number,"icon"?: string | null,"id"?: string,"name": string,"proficiency"?: number | null,"published_at"?: string | null,"slug": string,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Update: {
                    "category_id"?: string,"created_at"?: string,"display_order"?: number,"icon"?: string | null,"id"?: string,"name"?: string,"proficiency"?: number | null,"published_at"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "skills_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "skill_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"testimonials": {
                  Row: {
                    "author_avatar_path": string | null,"author_company": string | null,"author_name": string,"author_role": string | null,"created_at": string,"display_order": number,"id": string,"published_at": string | null,"quote": string,"rating": number | null,"status": Database["public"]['Enums']["content_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_avatar_path"?: string | null,"author_company"?: string | null,"author_name": string,"author_role"?: string | null,"created_at"?: string,"display_order"?: number,"id"?: string,"published_at"?: string | null,"quote": string,"rating"?: number | null,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Update: {
                    "author_avatar_path"?: string | null,"author_company"?: string | null,"author_name"?: string,"author_role"?: string | null,"created_at"?: string,"display_order"?: number,"id"?: string,"published_at"?: string | null,"quote"?: string,"rating"?: number | null,"status"?: Database["public"]['Enums']["content_status"],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "admin_session_state":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"clear_login_failures":
{ Args: { "p_ip_hash": string }; Returns: undefined
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"login_allowed":
{ Args: { "p_ip_hash": string }; Returns: boolean
                           },
"record_login_failure":
{ Args: { "p_ip_hash": string }; Returns: undefined
                           },
"reorder_sections":
{ Args: { "p_ids": (string)[] }; Returns: undefined
                           },
"set_project_skills":
{ Args: { "p_project_id": string,"p_skill_ids": (string)[] }; Returns: undefined
                           },
"submit_contact_message":
{ Args: { "p_email": string,"p_ip_hash": string,"p_message": string,"p_name": string,"p_subject": string }; Returns: string
                           }
          }
          Enums: {
            "admin_role": "owner","content_status": "draft"|"published","employment_type": "full_time"|"part_time"|"contract"|"freelance"|"internship","message_status": "new"|"read"|"archived"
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
            "admin_role": ["owner"],"content_status": ["draft", "published"],"employment_type": ["full_time", "part_time", "contract", "freelance", "internship"],"message_status": ["new", "read", "archived"]
          }
        }
} as const
