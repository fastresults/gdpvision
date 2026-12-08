export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_label: string | null
          created_at: string
          id: string
          metadata: NonNullable<Json>
          scope_key: string | null
          target_id: string | null
          target_type: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_label?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          scope_key?: string | null
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_label?: string | null
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          scope_key?: string | null
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      briefing_links: {
        Row: {
          ask_count: number
          client_label: string
          created_at: string
          created_by: string
          created_by_email: string | null
          expires_at: string
          id: string
          last_opened_at: string | null
          open_count: number
          proposal_slot: number
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          ask_count?: number
          client_label: string
          created_at?: string
          created_by: string
          created_by_email?: string | null
          expires_at?: string
          id?: string
          last_opened_at?: string | null
          open_count?: number
          proposal_slot?: number
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          ask_count?: number
          client_label?: string
          created_at?: string
          created_by?: string
          created_by_email?: string | null
          expires_at?: string
          id?: string
          last_opened_at?: string | null
          open_count?: number
          proposal_slot?: number
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "briefing_links_proposal_slot_fkey"
            columns: ["proposal_slot"]
            isOneToOne: false
            referencedRelation: "briefing_proposals"
            referencedColumns: ["slot"]
          },
        ]
      }
      briefing_messages: {
        Row: {
          audio_mime: string | null
          audio_path: string | null
          created_at: string
          display_name: string
          photo_path: string | null
          role_title: string
          slot: string
          transcript_final: string
          transcript_raw: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          audio_mime?: string | null
          audio_path?: string | null
          created_at?: string
          display_name?: string
          photo_path?: string | null
          role_title?: string
          slot: string
          transcript_final?: string
          transcript_raw?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          audio_mime?: string | null
          audio_path?: string | null
          created_at?: string
          display_name?: string
          photo_path?: string | null
          role_title?: string
          slot?: string
          transcript_final?: string
          transcript_raw?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      briefing_proposal_messages: {
        Row: {
          audio_mime: string | null
          audio_path: string | null
          created_at: string
          display_name: string
          id: string
          photo_path: string | null
          proposal_slot: number
          role_title: string
          slot: string
          transcript_final: string
          transcript_raw: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          audio_mime?: string | null
          audio_path?: string | null
          created_at?: string
          display_name?: string
          id?: string
          photo_path?: string | null
          proposal_slot: number
          role_title?: string
          slot: string
          transcript_final?: string
          transcript_raw?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          audio_mime?: string | null
          audio_path?: string | null
          created_at?: string
          display_name?: string
          id?: string
          photo_path?: string | null
          proposal_slot?: number
          role_title?: string
          slot?: string
          transcript_final?: string
          transcript_raw?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "briefing_proposal_messages_proposal_slot_fkey"
            columns: ["proposal_slot"]
            isOneToOne: false
            referencedRelation: "briefing_proposals"
            referencedColumns: ["slot"]
          },
        ]
      }
      briefing_proposals: {
        Row: {
          ask_limit: number
          client_name: string
          created_at: string
          label: string
          link_ttl_hours: number
          slot: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ask_limit?: number
          client_name?: string
          created_at?: string
          label: string
          link_ttl_hours?: number
          slot: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ask_limit?: number
          client_name?: string
          created_at?: string
          label?: string
          link_ttl_hours?: number
          slot?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      briefing_requests: {
        Row: {
          created_at: string
          email: string
          government: string
          id: string
          message: string | null
          name: string
          nation: string
          role: string
          status: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          government: string
          id?: string
          message?: string | null
          name: string
          nation: string
          role: string
          status?: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          government?: string
          id?: string
          message?: string | null
          name?: string
          nation?: string
          role?: string
          status?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      cabinet_agenda_items: {
        Row: {
          brief_md: string | null
          classification: string
          country_code: string
          created_at: string
          created_by: string | null
          dossier: NonNullable<Json>
          id: string
          motion_kind: string
          ordinal: number
          readiness_score: number
          recommendation: string | null
          session_id: string
          sponsor_ministry_id: string | null
          status: string
          time_box_min: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brief_md?: string | null
          classification?: string
          country_code: string
          created_at?: string
          created_by?: string | null
          dossier?: NonNullable<Json>
          id?: string
          motion_kind?: string
          ordinal?: number
          readiness_score?: number
          recommendation?: string | null
          session_id: string
          sponsor_ministry_id?: string | null
          status?: string
          time_box_min?: number
          title: string
          updated_at?: string
        }
        Update: {
          brief_md?: string | null
          classification?: string
          country_code?: string
          created_at?: string
          created_by?: string | null
          dossier?: NonNullable<Json>
          id?: string
          motion_kind?: string
          ordinal?: number
          readiness_score?: number
          recommendation?: string | null
          session_id?: string
          sponsor_ministry_id?: string | null
          status?: string
          time_box_min?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cabinet_agenda_items_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cabinet_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cabinet_agenda_items_sponsor_ministry_id_fkey"
            columns: ["sponsor_ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      cabinet_attendance: {
        Row: {
          attendee_name: string
          country_code: string
          created_at: string
          id: string
          is_chair: boolean
          present: boolean
          role: string | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          attendee_name: string
          country_code: string
          created_at?: string
          id?: string
          is_chair?: boolean
          present?: boolean
          role?: string | null
          session_id: string
        }
        Update: {
          attendee_name?: string
          country_code?: string
          created_at?: string
          id?: string
          is_chair?: boolean
          present?: boolean
          role?: string | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cabinet_attendance_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cabinet_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      cabinet_brief_cache: {
        Row: {
          brief_md: string
          citations: NonNullable<Json>
          country_code: string
          generated_at: string
          generated_by: string | null
          headline: string | null
          id: string
          model: string | null
          posture: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          brief_md: string
          citations?: NonNullable<Json>
          country_code: string
          generated_at?: string
          generated_by?: string | null
          headline?: string | null
          id?: string
          model?: string | null
          posture?: NonNullable<Json>
        }
        Update: {
          brief_md?: string
          citations?: NonNullable<Json>
          country_code?: string
          generated_at?: string
          generated_by?: string | null
          headline?: string | null
          id?: string
          model?: string | null
          posture?: NonNullable<Json>
        }
        Relationships: []
      }
      cabinet_sessions: {
        Row: {
          agenda: NonNullable<Json>
          chair_name: string | null
          chair_signed_at: string | null
          classification: string
          closed_at: string | null
          country_code: string
          created_at: string
          created_by: string | null
          held_at: string | null
          id: string
          minutes: string | null
          scheduled_for: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agenda?: NonNullable<Json>
          chair_name?: string | null
          chair_signed_at?: string | null
          classification?: string
          closed_at?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          held_at?: string | null
          id?: string
          minutes?: string | null
          scheduled_for?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          agenda?: NonNullable<Json>
          chair_name?: string | null
          chair_signed_at?: string | null
          classification?: string
          closed_at?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          held_at?: string | null
          id?: string
          minutes?: string | null
          scheduled_for?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cabinet_votes: {
        Row: {
          abstain_count: number
          against_count: number
          agenda_item_id: string
          country_code: string
          created_at: string
          for_count: number
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          abstain_count?: number
          against_count?: number
          agenda_item_id: string
          country_code: string
          created_at?: string
          for_count?: number
          notes?: string | null
          updated_at?: string
        }
        Update: {
          abstain_count?: number
          against_count?: number
          agenda_item_id?: string
          country_code?: string
          created_at?: string
          for_count?: number
          notes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cabinet_votes_agenda_item_id_fkey"
            columns: ["agenda_item_id"]
            isOneToOne: true
            referencedRelation: "cabinet_agenda_items"
            referencedColumns: ["id"]
          },
        ]
      }
      cadence_closes: {
        Row: {
          closed_at: string
          closed_by: string | null
          id: string
          notes: string | null
          period_label: string
          snapshot_count: number
          window_kind: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string
          closed_by?: string | null
          id?: string
          notes?: string | null
          period_label: string
          snapshot_count?: number
          window_kind: string
        }
        Update: {
          closed_at?: string
          closed_by?: string | null
          id?: string
          notes?: string | null
          period_label?: string
          snapshot_count?: number
          window_kind?: string
        }
        Relationships: []
      }
      calculator_leads: {
        Row: {
          configuration: NonNullable<Json>
          country: string | null
          created_at: string
          email: string
          id: string
          name: string
          organisation: string
          referrer: string | null
          role: string
          status: string
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          configuration?: NonNullable<Json>
          country?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          organisation: string
          referrer?: string | null
          role: string
          status?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          configuration?: NonNullable<Json>
          country?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          organisation?: string
          referrer?: string | null
          role?: string
          status?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      capital_flow_nodes: {
        Row: {
          created_at: string
          description: string | null
          gdp_cap_multiplier: number
          hue_token: string | null
          label: string
          node_key: string
          preferred_sources: string[]
          sector_code: string | null
          side: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          gdp_cap_multiplier?: number
          hue_token?: string | null
          label: string
          node_key: string
          preferred_sources?: string[]
          sector_code?: string | null
          side: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          gdp_cap_multiplier?: number
          hue_token?: string | null
          label?: string
          node_key?: string
          preferred_sources?: string[]
          sector_code?: string | null
          side?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      capital_flow_research_attempts: {
        Row: {
          confidence_grade: string | null
          country_code: string
          created_at: string
          error: string | null
          evidence: NonNullable<Json>
          formula: string | null
          id: string
          method: string | null
          node_key: string
          owner_country_code: string | null
          pass: string
          period: string | null
          provider: string
          run_id: string | null
          source_kind: string | null
          source_org: string | null
          source_url: string | null
          status: string
          uploaded_by: string | null
          validation: NonNullable<Json>
          value_usd_m: number | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          confidence_grade?: string | null
          country_code: string
          created_at?: string
          error?: string | null
          evidence?: NonNullable<Json>
          formula?: string | null
          id?: string
          method?: string | null
          node_key: string
          owner_country_code?: string | null
          pass: string
          period?: string | null
          provider: string
          run_id?: string | null
          source_kind?: string | null
          source_org?: string | null
          source_url?: string | null
          status?: string
          uploaded_by?: string | null
          validation?: NonNullable<Json>
          value_usd_m?: number | null
          visibility?: string
        }
        Update: {
          confidence_grade?: string | null
          country_code?: string
          created_at?: string
          error?: string | null
          evidence?: NonNullable<Json>
          formula?: string | null
          id?: string
          method?: string | null
          node_key?: string
          owner_country_code?: string | null
          pass?: string
          period?: string | null
          provider?: string
          run_id?: string | null
          source_kind?: string | null
          source_org?: string | null
          source_url?: string | null
          status?: string
          uploaded_by?: string | null
          validation?: NonNullable<Json>
          value_usd_m?: number | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "capital_flow_research_attempts_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "onboarding_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      card_tours: {
        Row: {
          card_key: string
          chapters: NonNullable<Json>
          created_at: string
          demo_data_notes: NonNullable<Json>
          demo_data_used: boolean
          duration_sec: number | null
          enabled: boolean
          poster_url: string | null
          production_error: string | null
          production_status: string
          publish_when_ready: boolean
          queued_at: string | null
          script: NonNullable<Json>
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          card_key: string
          chapters?: NonNullable<Json>
          created_at?: string
          demo_data_notes?: NonNullable<Json>
          demo_data_used?: boolean
          duration_sec?: number | null
          enabled?: boolean
          poster_url?: string | null
          production_error?: string | null
          production_status?: string
          publish_when_ready?: boolean
          queued_at?: string | null
          script?: NonNullable<Json>
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          card_key?: string
          chapters?: NonNullable<Json>
          created_at?: string
          demo_data_notes?: NonNullable<Json>
          demo_data_used?: boolean
          duration_sec?: number | null
          enabled?: boolean
          poster_url?: string | null
          production_error?: string | null
          production_status?: string
          publish_when_ready?: boolean
          queued_at?: string | null
          script?: NonNullable<Json>
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          behavior: string
          created_at: string
          icon: string
          id: string
          is_builtin: boolean
          label: string
          media_modes: string[]
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          behavior: string
          created_at?: string
          icon?: string
          id?: string
          is_builtin?: boolean
          label: string
          media_modes?: string[]
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          behavior?: string
          created_at?: string
          icon?: string
          id?: string
          is_builtin?: boolean
          label?: string
          media_modes?: string[]
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      citations: {
        Row: {
          bucket: string | null
          created_at: string
          created_by: string
          id: string
          memory_object_id: string | null
          owner_country_code: string | null
          owner_id: string
          owner_type: string
          position_offset: number | null
          quote: string | null
          scope_key: string
          sector_code: string | null
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          bucket?: string | null
          created_at?: string
          created_by: string
          id?: string
          memory_object_id?: string | null
          owner_country_code?: string | null
          owner_id: string
          owner_type: string
          position_offset?: number | null
          quote?: string | null
          scope_key: string
          sector_code?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          bucket?: string | null
          created_at?: string
          created_by?: string
          id?: string
          memory_object_id?: string | null
          owner_country_code?: string | null
          owner_id?: string
          owner_type?: string
          position_offset?: number | null
          quote?: string | null
          scope_key?: string
          sector_code?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "citations_memory_object_id_fkey"
            columns: ["memory_object_id"]
            isOneToOne: false
            referencedRelation: "memory_objects"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_protocols: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          cadence: string
          country_code: string
          created_at: string
          created_by: string | null
          due_date: string | null
          id: string
          method: string
          notes: string | null
          owner_agency: string | null
          requirement_id: string
          returned_at: string | null
          returned_by: string | null
          returned_note: string | null
          status: string
          submitted_at: string | null
          submitted_by: string | null
          updated_at: string
          validation_rules: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          cadence?: string
          country_code: string
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          method?: string
          notes?: string | null
          owner_agency?: string | null
          requirement_id: string
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          updated_at?: string
          validation_rules?: string | null
          version?: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          cadence?: string
          country_code?: string
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          id?: string
          method?: string
          notes?: string | null
          owner_agency?: string | null
          requirement_id?: string
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          updated_at?: string
          validation_rules?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "collection_protocols_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "standard_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      commitments: {
        Row: {
          agenda_item_id: string | null
          country_code: string
          created_at: string
          created_by: string | null
          decision_id: string | null
          due_at: string | null
          id: string
          ministry_id: string | null
          owner_id: string | null
          sector_code: string | null
          status: string
          success_metric: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          agenda_item_id?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          decision_id?: string | null
          due_at?: string | null
          id?: string
          ministry_id?: string | null
          owner_id?: string | null
          sector_code?: string | null
          status?: string
          success_metric?: string | null
          title: string
        }
        Update: {
          agenda_item_id?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          decision_id?: string | null
          due_at?: string | null
          id?: string
          ministry_id?: string | null
          owner_id?: string | null
          sector_code?: string | null
          status?: string
          success_metric?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "commitments_agenda_item_id_fkey"
            columns: ["agenda_item_id"]
            isOneToOne: false
            referencedRelation: "cabinet_agenda_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: false
            referencedRelation: "decisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      comms_artifact_revisions: {
        Row: {
          artifact_id: string
          body: string
          edited_at: string
          editor_id: string | null
          id: string
          scope_key: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          artifact_id: string
          body: string
          edited_at?: string
          editor_id?: string | null
          id?: string
          scope_key: string
          title?: string | null
        }
        Update: {
          artifact_id?: string
          body?: string
          edited_at?: string
          editor_id?: string | null
          id?: string
          scope_key?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comms_artifact_revisions_artifact_id_fkey"
            columns: ["artifact_id"]
            isOneToOne: false
            referencedRelation: "comms_artifacts"
            referencedColumns: ["id"]
          },
        ]
      }
      comms_artifacts: {
        Row: {
          approvals: NonNullable<Json>
          assigned_reviewers: string[] | null
          audience: string
          body: string
          channel: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          draft_state: string
          id: string
          is_template: boolean
          kind: string
          published_at: string | null
          published_url: string | null
          released_at: string | null
          scheduled_for: string | null
          scope_key: string
          signal_id: string | null
          strategy_id: string | null
          tags: string[]
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approvals?: NonNullable<Json>
          assigned_reviewers?: string[] | null
          audience: string
          body: string
          channel: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          draft_state?: string
          id?: string
          is_template?: boolean
          kind: string
          published_at?: string | null
          published_url?: string | null
          released_at?: string | null
          scheduled_for?: string | null
          scope_key: string
          signal_id?: string | null
          strategy_id?: string | null
          tags?: string[]
          title?: string | null
          updated_at?: string
        }
        Update: {
          approvals?: NonNullable<Json>
          assigned_reviewers?: string[] | null
          audience?: string
          body?: string
          channel?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          draft_state?: string
          id?: string
          is_template?: boolean
          kind?: string
          published_at?: string | null
          published_url?: string | null
          released_at?: string | null
          scheduled_for?: string | null
          scope_key?: string
          signal_id?: string | null
          strategy_id?: string | null
          tags?: string[]
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comms_artifacts_strategy_id_fkey"
            columns: ["strategy_id"]
            isOneToOne: false
            referencedRelation: "strategy_statements"
            referencedColumns: ["id"]
          },
        ]
      }
      comms_log: {
        Row: {
          body: string | null
          channel: string
          contact_id: string | null
          country_code: string
          created_at: string
          error: string | null
          id: string
          invitation_id: string | null
          purpose: string
          sent_at: string | null
          sent_by: string | null
          session_id: string | null
          status: string
          study_id: string | null
          subject: string | null
          template_id: string | null
          to_address: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          channel?: string
          contact_id?: string | null
          country_code: string
          created_at?: string
          error?: string | null
          id?: string
          invitation_id?: string | null
          purpose?: string
          sent_at?: string | null
          sent_by?: string | null
          session_id?: string | null
          status?: string
          study_id?: string | null
          subject?: string | null
          template_id?: string | null
          to_address?: string | null
          updated_at?: string
        }
        Update: {
          body?: string | null
          channel?: string
          contact_id?: string | null
          country_code?: string
          created_at?: string
          error?: string | null
          id?: string
          invitation_id?: string | null
          purpose?: string
          sent_at?: string | null
          sent_by?: string | null
          session_id?: string | null
          status?: string
          study_id?: string | null
          subject?: string | null
          template_id?: string | null
          to_address?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comms_log_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "research_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comms_log_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "research_invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comms_log_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "field_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comms_log_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comms_log_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "comms_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      comms_templates: {
        Row: {
          body: string
          channel: string
          country_code: string
          created_at: string
          created_by: string | null
          generated_by: string | null
          id: string
          project_id: string | null
          purpose: string
          study_id: string | null
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          channel?: string
          country_code: string
          created_at?: string
          created_by?: string | null
          generated_by?: string | null
          id?: string
          project_id?: string | null
          purpose?: string
          study_id?: string | null
          subject?: string | null
          updated_at?: string
        }
        Update: {
          body?: string
          channel?: string
          country_code?: string
          created_at?: string
          created_by?: string | null
          generated_by?: string | null
          id?: string
          project_id?: string | null
          purpose?: string
          study_id?: string | null
          subject?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comms_templates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comms_templates_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      compact_deliverables: {
        Row: {
          budget_currency: string | null
          budget_envelope: number | null
          citations: NonNullable<Json>
          compact_id: string
          country_code: string
          created_at: string
          dependencies: string[]
          id: string
          kpi_ids: string[]
          lead_ministry_id: string | null
          memory_object_id: string | null
          owner_country_code: string | null
          pledge_id: string
          quarterly_milestones: NonNullable<Json>
          risk_level: string | null
          signed_off_at: string | null
          signed_off_by: string | null
          supporting_ministry_ids: string[]
          theory_of_change: string | null
          title: string
          transformational_note: string | null
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          budget_currency?: string | null
          budget_envelope?: number | null
          citations?: NonNullable<Json>
          compact_id: string
          country_code: string
          created_at?: string
          dependencies?: string[]
          id?: string
          kpi_ids?: string[]
          lead_ministry_id?: string | null
          memory_object_id?: string | null
          owner_country_code?: string | null
          pledge_id: string
          quarterly_milestones?: NonNullable<Json>
          risk_level?: string | null
          signed_off_at?: string | null
          signed_off_by?: string | null
          supporting_ministry_ids?: string[]
          theory_of_change?: string | null
          title: string
          transformational_note?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          budget_currency?: string | null
          budget_envelope?: number | null
          citations?: NonNullable<Json>
          compact_id?: string
          country_code?: string
          created_at?: string
          dependencies?: string[]
          id?: string
          kpi_ids?: string[]
          lead_ministry_id?: string | null
          memory_object_id?: string | null
          owner_country_code?: string | null
          pledge_id?: string
          quarterly_milestones?: NonNullable<Json>
          risk_level?: string | null
          signed_off_at?: string | null
          signed_off_by?: string | null
          supporting_ministry_ids?: string[]
          theory_of_change?: string | null
          title?: string
          transformational_note?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "compact_deliverables_compact_id_fkey"
            columns: ["compact_id"]
            isOneToOne: false
            referencedRelation: "mandate_compacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_deliverables_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "compact_deliverables_lead_ministry_id_fkey"
            columns: ["lead_ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_deliverables_memory_object_id_fkey"
            columns: ["memory_object_id"]
            isOneToOne: false
            referencedRelation: "memory_objects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_deliverables_pledge_id_fkey"
            columns: ["pledge_id"]
            isOneToOne: false
            referencedRelation: "compact_pledges"
            referencedColumns: ["id"]
          },
        ]
      }
      compact_pillars: {
        Row: {
          citations: NonNullable<Json>
          color_token: string | null
          compact_id: string
          country_code: string
          created_at: string
          id: string
          narrative: string | null
          owner_country_code: string | null
          sort_order: number
          title: string
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          color_token?: string | null
          compact_id: string
          country_code: string
          created_at?: string
          id?: string
          narrative?: string | null
          owner_country_code?: string | null
          sort_order?: number
          title: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          citations?: NonNullable<Json>
          color_token?: string | null
          compact_id?: string
          country_code?: string
          created_at?: string
          id?: string
          narrative?: string | null
          owner_country_code?: string | null
          sort_order?: number
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "compact_pillars_compact_id_fkey"
            columns: ["compact_id"]
            isOneToOne: false
            referencedRelation: "mandate_compacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_pillars_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      compact_pledges: {
        Row: {
          baseline_value: number | null
          citations: NonNullable<Json>
          compact_id: string
          country_code: string
          created_at: string
          id: string
          memory_object_id: string | null
          owner_country_code: string | null
          page_ref: string | null
          pillar_id: string
          pledge_type: string | null
          sort_order: number
          target_value: number | null
          title: string
          unit: string | null
          updated_at: string
          uploaded_by: string | null
          verbatim_quote: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          baseline_value?: number | null
          citations?: NonNullable<Json>
          compact_id: string
          country_code: string
          created_at?: string
          id?: string
          memory_object_id?: string | null
          owner_country_code?: string | null
          page_ref?: string | null
          pillar_id: string
          pledge_type?: string | null
          sort_order?: number
          target_value?: number | null
          title: string
          unit?: string | null
          updated_at?: string
          uploaded_by?: string | null
          verbatim_quote?: string | null
          visibility?: string
        }
        Update: {
          baseline_value?: number | null
          citations?: NonNullable<Json>
          compact_id?: string
          country_code?: string
          created_at?: string
          id?: string
          memory_object_id?: string | null
          owner_country_code?: string | null
          page_ref?: string | null
          pillar_id?: string
          pledge_type?: string | null
          sort_order?: number
          target_value?: number | null
          title?: string
          unit?: string | null
          updated_at?: string
          uploaded_by?: string | null
          verbatim_quote?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "compact_pledges_compact_id_fkey"
            columns: ["compact_id"]
            isOneToOne: false
            referencedRelation: "mandate_compacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_pledges_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "compact_pledges_memory_object_id_fkey"
            columns: ["memory_object_id"]
            isOneToOne: false
            referencedRelation: "memory_objects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_pledges_pillar_id_fkey"
            columns: ["pillar_id"]
            isOneToOne: false
            referencedRelation: "compact_pillars"
            referencedColumns: ["id"]
          },
        ]
      }
      compact_revisions: {
        Row: {
          compact_id: string
          country_code: string
          created_at: string
          editor_id: string | null
          id: string
          owner_country_code: string | null
          reason: string | null
          revision_number: number
          snapshot: NonNullable<Json>
          visibility: string
        }
        ComputedFields: never
        Insert: {
          compact_id: string
          country_code: string
          created_at?: string
          editor_id?: string | null
          id?: string
          owner_country_code?: string | null
          reason?: string | null
          revision_number: number
          snapshot?: NonNullable<Json>
          visibility?: string
        }
        Update: {
          compact_id?: string
          country_code?: string
          created_at?: string
          editor_id?: string | null
          id?: string
          owner_country_code?: string | null
          reason?: string | null
          revision_number?: number
          snapshot?: NonNullable<Json>
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "compact_revisions_compact_id_fkey"
            columns: ["compact_id"]
            isOneToOne: false
            referencedRelation: "mandate_compacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_revisions_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      compact_runs: {
        Row: {
          compact_id: string
          country_code: string
          created_by: string | null
          error: string | null
          finished_at: string | null
          heartbeat_at: string
          id: string
          result: Json | null
          stage: string | null
          stage_detail: string | null
          started_at: string
          status: string
          step: string
        }
        ComputedFields: never
        Insert: {
          compact_id: string
          country_code: string
          created_by?: string | null
          error?: string | null
          finished_at?: string | null
          heartbeat_at?: string
          id?: string
          result?: Json | null
          stage?: string | null
          stage_detail?: string | null
          started_at?: string
          status?: string
          step: string
        }
        Update: {
          compact_id?: string
          country_code?: string
          created_by?: string | null
          error?: string | null
          finished_at?: string | null
          heartbeat_at?: string
          id?: string
          result?: Json | null
          stage?: string | null
          stage_detail?: string | null
          started_at?: string
          status?: string
          step?: string
        }
        Relationships: [
          {
            foreignKeyName: "compact_runs_compact_id_fkey"
            columns: ["compact_id"]
            isOneToOne: false
            referencedRelation: "mandate_compacts"
            referencedColumns: ["id"]
          },
        ]
      }
      compact_scorecards: {
        Row: {
          at_risk_pct: number
          broken_pct: number
          compact_id: string
          computed_at: string
          country_code: string
          delivered_pct: number
          id: string
          ministry_id: string | null
          off_track_pct: number
          on_track_pct: number
          owner_country_code: string | null
          period: string
          visibility: string
          weighted_progress: number
        }
        ComputedFields: never
        Insert: {
          at_risk_pct?: number
          broken_pct?: number
          compact_id: string
          computed_at?: string
          country_code: string
          delivered_pct?: number
          id?: string
          ministry_id?: string | null
          off_track_pct?: number
          on_track_pct?: number
          owner_country_code?: string | null
          period: string
          visibility?: string
          weighted_progress?: number
        }
        Update: {
          at_risk_pct?: number
          broken_pct?: number
          compact_id?: string
          computed_at?: string
          country_code?: string
          delivered_pct?: number
          id?: string
          ministry_id?: string | null
          off_track_pct?: number
          on_track_pct?: number
          owner_country_code?: string | null
          period?: string
          visibility?: string
          weighted_progress?: number
        }
        Relationships: [
          {
            foreignKeyName: "compact_scorecards_compact_id_fkey"
            columns: ["compact_id"]
            isOneToOne: false
            referencedRelation: "mandate_compacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_scorecards_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "compact_scorecards_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      compact_status_updates: {
        Row: {
          compact_id: string
          country_code: string
          created_at: string
          deliverable_id: string
          evidence_url: string | null
          id: string
          kpi_snapshot: NonNullable<Json>
          memory_object_id: string | null
          ministry_id: string | null
          narrative: string | null
          owner_country_code: string | null
          period: string
          reported_by: string | null
          status: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          compact_id: string
          country_code: string
          created_at?: string
          deliverable_id: string
          evidence_url?: string | null
          id?: string
          kpi_snapshot?: NonNullable<Json>
          memory_object_id?: string | null
          ministry_id?: string | null
          narrative?: string | null
          owner_country_code?: string | null
          period: string
          reported_by?: string | null
          status: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          compact_id?: string
          country_code?: string
          created_at?: string
          deliverable_id?: string
          evidence_url?: string | null
          id?: string
          kpi_snapshot?: NonNullable<Json>
          memory_object_id?: string | null
          ministry_id?: string | null
          narrative?: string | null
          owner_country_code?: string | null
          period?: string
          reported_by?: string | null
          status?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "compact_status_updates_compact_id_fkey"
            columns: ["compact_id"]
            isOneToOne: false
            referencedRelation: "mandate_compacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_status_updates_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "compact_status_updates_deliverable_id_fkey"
            columns: ["deliverable_id"]
            isOneToOne: false
            referencedRelation: "compact_deliverables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_status_updates_memory_object_id_fkey"
            columns: ["memory_object_id"]
            isOneToOne: false
            referencedRelation: "memory_objects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compact_status_updates_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      compact_transformational_plans: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          authored_at: string
          authored_by: string | null
          compact_id: string
          country_code: string
          created_at: string
          id: string
          metrics: NonNullable<Json>
          model: string | null
          narrative_signal_id: string | null
          narrative_strategy_id: string | null
          published_at: string | null
          sections: NonNullable<Json>
          sources: NonNullable<Json>
          status: string
          subtitle: string | null
          title: string | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          authored_at?: string
          authored_by?: string | null
          compact_id: string
          country_code: string
          created_at?: string
          id?: string
          metrics?: NonNullable<Json>
          model?: string | null
          narrative_signal_id?: string | null
          narrative_strategy_id?: string | null
          published_at?: string | null
          sections?: NonNullable<Json>
          sources?: NonNullable<Json>
          status?: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          authored_at?: string
          authored_by?: string | null
          compact_id?: string
          country_code?: string
          created_at?: string
          id?: string
          metrics?: NonNullable<Json>
          model?: string | null
          narrative_signal_id?: string | null
          narrative_strategy_id?: string | null
          published_at?: string | null
          sections?: NonNullable<Json>
          sources?: NonNullable<Json>
          status?: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "compact_transformational_plans_compact_id_fkey"
            columns: ["compact_id"]
            isOneToOne: false
            referencedRelation: "mandate_compacts"
            referencedColumns: ["id"]
          },
        ]
      }
      corpus_fetch_attempts: {
        Row: {
          actor: string | null
          country_code: string
          created_at: string
          credits: number | null
          domain: string
          id: string
          key: string
          latency_ms: number | null
          notes: Json | null
          outcome: string
          tier: string | null
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          country_code: string
          created_at?: string
          credits?: number | null
          domain: string
          id?: string
          key: string
          latency_ms?: number | null
          notes?: Json | null
          outcome: string
          tier?: string | null
        }
        Update: {
          actor?: string | null
          country_code?: string
          created_at?: string
          credits?: number | null
          domain?: string
          id?: string
          key?: string
          latency_ms?: number | null
          notes?: Json | null
          outcome?: string
          tier?: string | null
        }
        Relationships: []
      }
      counsel_answers: {
        Row: {
          citations: NonNullable<Json>
          content_hash: string
          created_at: string
          evidence_reason: string | null
          evidence_state: string | null
          id: string
          parent_answer_id: string | null
          question: string
          research_sources: NonNullable<Json>
          scenario_snapshot: Json | null
          scope_key: string
          spoken_block: string | null
          tags: NonNullable<Json>
          user_id: string
          written_block: string | null
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          content_hash: string
          created_at?: string
          evidence_reason?: string | null
          evidence_state?: string | null
          id?: string
          parent_answer_id?: string | null
          question: string
          research_sources?: NonNullable<Json>
          scenario_snapshot?: Json | null
          scope_key: string
          spoken_block?: string | null
          tags?: NonNullable<Json>
          user_id: string
          written_block?: string | null
        }
        Update: {
          citations?: NonNullable<Json>
          content_hash?: string
          created_at?: string
          evidence_reason?: string | null
          evidence_state?: string | null
          id?: string
          parent_answer_id?: string | null
          question?: string
          research_sources?: NonNullable<Json>
          scenario_snapshot?: Json | null
          scope_key?: string
          spoken_block?: string | null
          tags?: NonNullable<Json>
          user_id?: string
          written_block?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "counsel_answers_parent_answer_id_fkey"
            columns: ["parent_answer_id"]
            isOneToOne: false
            referencedRelation: "counsel_answers"
            referencedColumns: ["id"]
          },
        ]
      }
      countries: {
        Row: {
          code: string
          country_pack: NonNullable<Json>
          created_at: string
          currency: string
          fiscal_year_start_month: number
          gdp_committed_at: string | null
          gdp_current_usd: number | null
          gdp_year: number | null
          is_caricom: boolean
          is_cbi_state: boolean
          is_oecs: boolean
          iso3: string | null
          membership_tier: string
          name: string
          profile_committed_at: string | null
          signature_generated_at: string | null
          signature_json: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          country_pack?: NonNullable<Json>
          created_at?: string
          currency?: string
          fiscal_year_start_month?: number
          gdp_committed_at?: string | null
          gdp_current_usd?: number | null
          gdp_year?: number | null
          is_caricom?: boolean
          is_cbi_state?: boolean
          is_oecs?: boolean
          iso3?: string | null
          membership_tier: string
          name: string
          profile_committed_at?: string | null
          signature_generated_at?: string | null
          signature_json?: Json | null
          updated_at?: string
        }
        Update: {
          code?: string
          country_pack?: NonNullable<Json>
          created_at?: string
          currency?: string
          fiscal_year_start_month?: number
          gdp_committed_at?: string | null
          gdp_current_usd?: number | null
          gdp_year?: number | null
          is_caricom?: boolean
          is_cbi_state?: boolean
          is_oecs?: boolean
          iso3?: string | null
          membership_tier?: string
          name?: string
          profile_committed_at?: string | null
          signature_generated_at?: string | null
          signature_json?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      country_access_requests: {
        Row: {
          country_code: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          note: string | null
          requested_role: Database["public"]["Enums"]["app_role"]
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          note?: string | null
          requested_role?: Database["public"]["Enums"]["app_role"]
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          country_code?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          note?: string | null
          requested_role?: Database["public"]["Enums"]["app_role"]
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_access_requests_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      country_authorized_domains: {
        Row: {
          citation_count: number
          country_code: string
          created_at: string
          demoted_at: string | null
          domain: string
          first_seen_stage: string | null
          id: string
          last_used_at: string
          tier: string
        }
        ComputedFields: never
        Insert: {
          citation_count?: number
          country_code: string
          created_at?: string
          demoted_at?: string | null
          domain: string
          first_seen_stage?: string | null
          id?: string
          last_used_at?: string
          tier: string
        }
        Update: {
          citation_count?: number
          country_code?: string
          created_at?: string
          demoted_at?: string | null
          domain?: string
          first_seen_stage?: string | null
          id?: string
          last_used_at?: string
          tier?: string
        }
        Relationships: []
      }
      country_capital_flow_partners: {
        Row: {
          citations: NonNullable<Json>
          confidence_grade: string
          country_code: string
          created_at: string
          id: string
          node_key: string
          partner_iso3: string | null
          partner_lat: number | null
          partner_lon: number | null
          partner_name: string
          period: string
          share_pct: number | null
          updated_at: string
          value_usd_m: number | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          confidence_grade?: string
          country_code: string
          created_at?: string
          id?: string
          node_key: string
          partner_iso3?: string | null
          partner_lat?: number | null
          partner_lon?: number | null
          partner_name: string
          period: string
          share_pct?: number | null
          updated_at?: string
          value_usd_m?: number | null
          visibility?: string
        }
        Update: {
          citations?: NonNullable<Json>
          confidence_grade?: string
          country_code?: string
          created_at?: string
          id?: string
          node_key?: string
          partner_iso3?: string | null
          partner_lat?: number | null
          partner_lon?: number | null
          partner_name?: string
          period?: string
          share_pct?: number | null
          updated_at?: string
          value_usd_m?: number | null
          visibility?: string
        }
        Relationships: []
      }
      country_capital_flows: {
        Row: {
          citations: NonNullable<Json>
          confidence_grade: string
          country_code: string
          created_at: string
          id: string
          method: string
          node_key: string
          notes: string | null
          owner_country_code: string | null
          period: string
          provenance: string
          updated_at: string
          uploaded_by: string | null
          value_usd_m: number
          visibility: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          confidence_grade?: string
          country_code: string
          created_at?: string
          id?: string
          method?: string
          node_key: string
          notes?: string | null
          owner_country_code?: string | null
          period: string
          provenance?: string
          updated_at?: string
          uploaded_by?: string | null
          value_usd_m: number
          visibility?: string
        }
        Update: {
          citations?: NonNullable<Json>
          confidence_grade?: string
          country_code?: string
          created_at?: string
          id?: string
          method?: string
          node_key?: string
          notes?: string | null
          owner_country_code?: string | null
          period?: string
          provenance?: string
          updated_at?: string
          uploaded_by?: string | null
          value_usd_m?: number
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_capital_flows_node_key_fkey"
            columns: ["node_key"]
            isOneToOne: false
            referencedRelation: "capital_flow_nodes"
            referencedColumns: ["node_key"]
          },
        ]
      }
      country_kpi_points: {
        Row: {
          country_kpi_id: string
          created_at: string
          id: string
          owner_country_code: string | null
          period: string
          source_id: string | null
          source_url: string | null
          uploaded_by: string | null
          value: number
          visibility: string
        }
        ComputedFields: never
        Insert: {
          country_kpi_id: string
          created_at?: string
          id?: string
          owner_country_code?: string | null
          period: string
          source_id?: string | null
          source_url?: string | null
          uploaded_by?: string | null
          value: number
          visibility?: string
        }
        Update: {
          country_kpi_id?: string
          created_at?: string
          id?: string
          owner_country_code?: string | null
          period?: string
          source_id?: string | null
          source_url?: string | null
          uploaded_by?: string | null
          value?: number
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_kpi_points_country_kpi_id_fkey"
            columns: ["country_kpi_id"]
            isOneToOne: false
            referencedRelation: "country_kpis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "country_kpi_points_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "country_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      country_kpis: {
        Row: {
          admin_note: string | null
          category: string | null
          confidence: string | null
          country_code: string
          created_at: string
          direction: string
          freshness_status: string
          id: string
          inference_evidence: Json | null
          inference_history: NonNullable<Json>
          inference_model: string | null
          inference_rationale: string | null
          inferred_at: string | null
          kpi_code: string
          label: string
          last_verified_at: string | null
          latest_period: string | null
          latest_value: number | null
          notes: string | null
          owner_country_code: string | null
          provenance: string
          research_notes: string | null
          source_id: string | null
          source_url: string | null
          target: number | null
          unit: string
          updated_at: string
          uploaded_by: string | null
          verified_at: string | null
          verified_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          category?: string | null
          confidence?: string | null
          country_code: string
          created_at?: string
          direction?: string
          freshness_status?: string
          id?: string
          inference_evidence?: Json | null
          inference_history?: NonNullable<Json>
          inference_model?: string | null
          inference_rationale?: string | null
          inferred_at?: string | null
          kpi_code: string
          label: string
          last_verified_at?: string | null
          latest_period?: string | null
          latest_value?: number | null
          notes?: string | null
          owner_country_code?: string | null
          provenance?: string
          research_notes?: string | null
          source_id?: string | null
          source_url?: string | null
          target?: number | null
          unit: string
          updated_at?: string
          uploaded_by?: string | null
          verified_at?: string | null
          verified_by?: string | null
          visibility?: string
        }
        Update: {
          admin_note?: string | null
          category?: string | null
          confidence?: string | null
          country_code?: string
          created_at?: string
          direction?: string
          freshness_status?: string
          id?: string
          inference_evidence?: Json | null
          inference_history?: NonNullable<Json>
          inference_model?: string | null
          inference_rationale?: string | null
          inferred_at?: string | null
          kpi_code?: string
          label?: string
          last_verified_at?: string | null
          latest_period?: string | null
          latest_value?: number | null
          notes?: string | null
          owner_country_code?: string | null
          provenance?: string
          research_notes?: string | null
          source_id?: string | null
          source_url?: string | null
          target?: number | null
          unit?: string
          updated_at?: string
          uploaded_by?: string | null
          verified_at?: string | null
          verified_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_kpis_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "country_kpis_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "country_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      country_manifestos: {
        Row: {
          citations: NonNullable<Json>
          confidence_grade: string | null
          country_code: string
          created_at: string
          election_cycle: string
          id: string
          owner_country_code: string | null
          party_id: string
          pledges: NonNullable<Json>
          source_document_id: string | null
          source_url: string | null
          summary: string | null
          themes: NonNullable<Json>
          thumbnail_path: string | null
          thumbnail_source: string
          thumbnail_updated_at: string | null
          title: string | null
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          confidence_grade?: string | null
          country_code: string
          created_at?: string
          election_cycle: string
          id?: string
          owner_country_code?: string | null
          party_id: string
          pledges?: NonNullable<Json>
          source_document_id?: string | null
          source_url?: string | null
          summary?: string | null
          themes?: NonNullable<Json>
          thumbnail_path?: string | null
          thumbnail_source?: string
          thumbnail_updated_at?: string | null
          title?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          citations?: NonNullable<Json>
          confidence_grade?: string | null
          country_code?: string
          created_at?: string
          election_cycle?: string
          id?: string
          owner_country_code?: string | null
          party_id?: string
          pledges?: NonNullable<Json>
          source_document_id?: string | null
          source_url?: string | null
          summary?: string | null
          themes?: NonNullable<Json>
          thumbnail_path?: string | null
          thumbnail_source?: string
          thumbnail_updated_at?: string | null
          title?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_manifestos_party_id_fkey"
            columns: ["party_id"]
            isOneToOne: false
            referencedRelation: "country_parties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "country_manifestos_source_document_id_fkey"
            columns: ["source_document_id"]
            isOneToOne: false
            referencedRelation: "country_source_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      country_parties: {
        Row: {
          abbreviation: string | null
          coalition_role: string | null
          confidence_grade: string | null
          country_code: string
          created_at: string
          founded_year: number | null
          id: string
          ideology: string | null
          is_ruling: boolean
          last_election_date: string | null
          leader_name: string | null
          leader_role: string | null
          name: string
          owner_country_code: string | null
          seats_current: number | null
          seats_total: number | null
          source_urls: NonNullable<Json>
          updated_at: string
          uploaded_by: string | null
          visibility: string
          vote_share_pct: number | null
        }
        ComputedFields: never
        Insert: {
          abbreviation?: string | null
          coalition_role?: string | null
          confidence_grade?: string | null
          country_code: string
          created_at?: string
          founded_year?: number | null
          id?: string
          ideology?: string | null
          is_ruling?: boolean
          last_election_date?: string | null
          leader_name?: string | null
          leader_role?: string | null
          name: string
          owner_country_code?: string | null
          seats_current?: number | null
          seats_total?: number | null
          source_urls?: NonNullable<Json>
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
          vote_share_pct?: number | null
        }
        Update: {
          abbreviation?: string | null
          coalition_role?: string | null
          confidence_grade?: string | null
          country_code?: string
          created_at?: string
          founded_year?: number | null
          id?: string
          ideology?: string | null
          is_ruling?: boolean
          last_election_date?: string | null
          leader_name?: string | null
          leader_role?: string | null
          name?: string
          owner_country_code?: string | null
          seats_current?: number | null
          seats_total?: number | null
          source_urls?: NonNullable<Json>
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
          vote_share_pct?: number | null
        }
        Relationships: []
      }
      country_sectors: {
        Row: {
          confidence_grade: string
          country_code: string
          created_at: string
          sector_code: string
          share_pct: number
          source_ref: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence_grade?: string
          country_code: string
          created_at?: string
          sector_code: string
          share_pct: number
          source_ref?: string | null
          updated_at?: string
        }
        Update: {
          confidence_grade?: string
          country_code?: string
          created_at?: string
          sector_code?: string
          share_pct?: number
          source_ref?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_sectors_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "country_sectors_sector_code_fkey"
            columns: ["sector_code"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["code"]
          },
        ]
      }
      country_source_chunks: {
        Row: {
          chunk_index: number
          content: string
          country_code: string
          created_at: string
          document_id: string
          embedding: string | null
          id: string
          owner_country_code: string | null
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          chunk_index: number
          content: string
          country_code: string
          created_at?: string
          document_id: string
          embedding?: string | null
          id?: string
          owner_country_code?: string | null
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          chunk_index?: number
          content?: string
          country_code?: string
          created_at?: string
          document_id?: string
          embedding?: string | null
          id?: string
          owner_country_code?: string | null
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_source_chunks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "country_source_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      country_source_connections: {
        Row: {
          auth_header_name: string | null
          config: NonNullable<Json>
          country_source_id: string
          created_at: string
          endpoint_url: string
          id: string
          kind: string
          last_error: string | null
          last_polled_at: string | null
          last_status: string | null
          secret_ref: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_header_name?: string | null
          config?: NonNullable<Json>
          country_source_id: string
          created_at?: string
          endpoint_url: string
          id?: string
          kind: string
          last_error?: string | null
          last_polled_at?: string | null
          last_status?: string | null
          secret_ref?: string | null
          updated_at?: string
        }
        Update: {
          auth_header_name?: string | null
          config?: NonNullable<Json>
          country_source_id?: string
          created_at?: string
          endpoint_url?: string
          id?: string
          kind?: string
          last_error?: string | null
          last_polled_at?: string | null
          last_status?: string | null
          secret_ref?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_source_connections_country_source_id_fkey"
            columns: ["country_source_id"]
            isOneToOne: true
            referencedRelation: "country_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      country_source_documents: {
        Row: {
          char_count: number
          chunk_count: number
          content_hash: string | null
          country_source_id: string
          created_at: string
          fetched_at: string
          id: string
          owner_country_code: string | null
          page_key: string | null
          page_title: string | null
          page_url: string | null
          raw_text: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          char_count: number
          chunk_count?: number
          content_hash?: string | null
          country_source_id: string
          created_at?: string
          fetched_at?: string
          id?: string
          owner_country_code?: string | null
          page_key?: string | null
          page_title?: string | null
          page_url?: string | null
          raw_text: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          char_count?: number
          chunk_count?: number
          content_hash?: string | null
          country_source_id?: string
          created_at?: string
          fetched_at?: string
          id?: string
          owner_country_code?: string | null
          page_key?: string | null
          page_title?: string | null
          page_url?: string | null
          raw_text?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_source_documents_country_source_id_fkey"
            columns: ["country_source_id"]
            isOneToOne: false
            referencedRelation: "country_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      country_sources: {
        Row: {
          active: boolean
          connection_kind: string | null
          country_code: string
          crawl_job_id: string | null
          crawl_progress: NonNullable<Json>
          crawl_status: string | null
          created_at: string
          created_by: string | null
          fetch_error: string | null
          fetch_status: string | null
          id: string
          kind: string
          last_fetched_at: string | null
          org: string
          owner_country_code: string | null
          quality_score: number
          storage_path: string | null
          summary: string | null
          summary_generated_at: string | null
          tags: string[]
          title: string
          tld: string | null
          updated_at: string
          uploaded_by: string | null
          url: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          connection_kind?: string | null
          country_code: string
          crawl_job_id?: string | null
          crawl_progress?: NonNullable<Json>
          crawl_status?: string | null
          created_at?: string
          created_by?: string | null
          fetch_error?: string | null
          fetch_status?: string | null
          id?: string
          kind: string
          last_fetched_at?: string | null
          org: string
          owner_country_code?: string | null
          quality_score?: number
          storage_path?: string | null
          summary?: string | null
          summary_generated_at?: string | null
          tags?: string[]
          title: string
          tld?: string | null
          updated_at?: string
          uploaded_by?: string | null
          url: string
          visibility?: string
        }
        Update: {
          active?: boolean
          connection_kind?: string | null
          country_code?: string
          crawl_job_id?: string | null
          crawl_progress?: NonNullable<Json>
          crawl_status?: string | null
          created_at?: string
          created_by?: string | null
          fetch_error?: string | null
          fetch_status?: string | null
          id?: string
          kind?: string
          last_fetched_at?: string | null
          org?: string
          owner_country_code?: string | null
          quality_score?: number
          storage_path?: string | null
          summary?: string | null
          summary_generated_at?: string | null
          tags?: string[]
          title?: string
          tld?: string | null
          updated_at?: string
          uploaded_by?: string | null
          url?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "country_sources_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      curation_batches: {
        Row: {
          committed_at: string
          curator_id: string | null
          id: string
          item_count: number
          scope_key: string
          weight_distribution: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          committed_at?: string
          curator_id?: string | null
          id?: string
          item_count?: number
          scope_key: string
          weight_distribution?: NonNullable<Json>
        }
        Update: {
          committed_at?: string
          curator_id?: string | null
          id?: string
          item_count?: number
          scope_key?: string
          weight_distribution?: NonNullable<Json>
        }
        Relationships: []
      }
      data_revisions: {
        Row: {
          actor_id: string | null
          created_at: string
          id: string
          new_value: number | null
          period: string | null
          previous_value: number | null
          reason: string | null
          series_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          id?: string
          new_value?: number | null
          period?: string | null
          previous_value?: number | null
          reason?: string | null
          series_id?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          id?: string
          new_value?: number | null
          period?: string | null
          previous_value?: number | null
          reason?: string | null
          series_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "data_revisions_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_revisions_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series_freshness"
            referencedColumns: ["series_id"]
          },
        ]
      }
      decisions: {
        Row: {
          agenda_item_id: string | null
          body: string | null
          classification: string
          country_code: string
          duration_sec: number | null
          id: string
          mandate_id: string | null
          motion_kind: string | null
          recorded_at: string
          recorded_by: string | null
          session_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          agenda_item_id?: string | null
          body?: string | null
          classification?: string
          country_code: string
          duration_sec?: number | null
          id?: string
          mandate_id?: string | null
          motion_kind?: string | null
          recorded_at?: string
          recorded_by?: string | null
          session_id: string
          title: string
        }
        Update: {
          agenda_item_id?: string | null
          body?: string | null
          classification?: string
          country_code?: string
          duration_sec?: number | null
          id?: string
          mandate_id?: string | null
          motion_kind?: string | null
          recorded_at?: string
          recorded_by?: string | null
          session_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "decisions_agenda_item_id_fkey"
            columns: ["agenda_item_id"]
            isOneToOne: false
            referencedRelation: "cabinet_agenda_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decisions_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decisions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cabinet_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_seed_rows: {
        Row: {
          card_key: string
          created_at: string
          id: string
          note: string | null
          row_id: string
          target_table: string
        }
        ComputedFields: never
        Insert: {
          card_key: string
          created_at?: string
          id?: string
          note?: string | null
          row_id: string
          target_table: string
        }
        Update: {
          card_key?: string
          created_at?: string
          id?: string
          note?: string | null
          row_id?: string
          target_table?: string
        }
        Relationships: []
      }
      dossier_questions: {
        Row: {
          answer_ref: string | null
          created_at: string
          created_by: string | null
          id: string
          question: string
          scope_key: string
          sector_code: string | null
          signal_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer_ref?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          question: string
          scope_key: string
          sector_code?: string | null
          signal_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          answer_ref?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          question?: string
          scope_key?: string
          sector_code?: string | null
          signal_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_questions_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: false
            referencedRelation: "intake_items"
            referencedColumns: ["id"]
          },
        ]
      }
      egov_api_keys: {
        Row: {
          allowed_origins: string[]
          country_code: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          key_hash: string
          key_hint: string
          label: string
          last_used_at: string | null
          prd_id: string | null
          request_count: number
          revoked_at: string | null
          revoked_by: string | null
          scopes: string[]
        }
        ComputedFields: never
        Insert: {
          allowed_origins?: string[]
          country_code: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          key_hash: string
          key_hint: string
          label: string
          last_used_at?: string | null
          prd_id?: string | null
          request_count?: number
          revoked_at?: string | null
          revoked_by?: string | null
          scopes?: string[]
        }
        Update: {
          allowed_origins?: string[]
          country_code?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          key_hash?: string
          key_hint?: string
          label?: string
          last_used_at?: string | null
          prd_id?: string | null
          request_count?: number
          revoked_at?: string | null
          revoked_by?: string | null
          scopes?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "egov_api_keys_prd_id_fkey"
            columns: ["prd_id"]
            isOneToOne: false
            referencedRelation: "egov_prds"
            referencedColumns: ["id"]
          },
        ]
      }
      egov_prd_citations: {
        Row: {
          confidence: number | null
          country_code: string
          created_at: string
          excerpt: string | null
          id: string
          label: string
          section_id: string
          source_kind: string
          source_ref: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          country_code: string
          created_at?: string
          excerpt?: string | null
          id?: string
          label: string
          section_id: string
          source_kind: string
          source_ref: string
        }
        Update: {
          confidence?: number | null
          country_code?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          label?: string
          section_id?: string
          source_kind?: string
          source_ref?: string
        }
        Relationships: [
          {
            foreignKeyName: "egov_prd_citations_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "egov_prd_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      egov_prd_sections: {
        Row: {
          authored_at: string | null
          body_md: string
          context: NonNullable<Json>
          context_hash: string | null
          country_code: string
          created_at: string
          edited_at: string | null
          edited_by: string | null
          heading: string
          id: string
          model: string | null
          ordinal: number
          prd_id: string
          stage_key: string
          status: string
        }
        ComputedFields: never
        Insert: {
          authored_at?: string | null
          body_md?: string
          context?: NonNullable<Json>
          context_hash?: string | null
          country_code: string
          created_at?: string
          edited_at?: string | null
          edited_by?: string | null
          heading: string
          id?: string
          model?: string | null
          ordinal: number
          prd_id: string
          stage_key: string
          status?: string
        }
        Update: {
          authored_at?: string | null
          body_md?: string
          context?: NonNullable<Json>
          context_hash?: string | null
          country_code?: string
          created_at?: string
          edited_at?: string | null
          edited_by?: string | null
          heading?: string
          id?: string
          model?: string | null
          ordinal?: number
          prd_id?: string
          stage_key?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "egov_prd_sections_prd_id_fkey"
            columns: ["prd_id"]
            isOneToOne: false
            referencedRelation: "egov_prds"
            referencedColumns: ["id"]
          },
        ]
      }
      egov_prd_share_links: {
        Row: {
          country_code: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          label: string
          last_viewed_at: string | null
          max_views: number | null
          prd_id: string
          revoked_at: string | null
          revoked_by: string | null
          token_hash: string
          token_hint: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          label: string
          last_viewed_at?: string | null
          max_views?: number | null
          prd_id: string
          revoked_at?: string | null
          revoked_by?: string | null
          token_hash: string
          token_hint: string
          view_count?: number
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          label?: string
          last_viewed_at?: string | null
          max_views?: number | null
          prd_id?: string
          revoked_at?: string | null
          revoked_by?: string | null
          token_hash?: string
          token_hint?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "egov_prd_share_links_prd_id_fkey"
            columns: ["prd_id"]
            isOneToOne: false
            referencedRelation: "egov_prds"
            referencedColumns: ["id"]
          },
        ]
      }
      egov_prd_snapshots: {
        Row: {
          country_code: string
          id: string
          prd_id: string
          reason: string
          sections: NonNullable<Json>
          taken_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          id?: string
          prd_id: string
          reason: string
          sections: NonNullable<Json>
          taken_at?: string
        }
        Update: {
          country_code?: string
          id?: string
          prd_id?: string
          reason?: string
          sections?: NonNullable<Json>
          taken_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "egov_prd_snapshots_prd_id_fkey"
            columns: ["prd_id"]
            isOneToOne: false
            referencedRelation: "egov_prds"
            referencedColumns: ["id"]
          },
        ]
      }
      egov_prds: {
        Row: {
          approval_mode: string | null
          approved_at: string | null
          approved_by: string | null
          brand: NonNullable<Json>
          country_code: string
          created_at: string
          created_by: string | null
          id: string
          model: string | null
          returned_at: string | null
          returned_by: string | null
          returned_note: string | null
          scope: NonNullable<Json>
          status: string
          submitted_at: string | null
          submitted_by: string | null
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approval_mode?: string | null
          approved_at?: string | null
          approved_by?: string | null
          brand?: NonNullable<Json>
          country_code: string
          created_at?: string
          created_by?: string | null
          id?: string
          model?: string | null
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          scope?: NonNullable<Json>
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          approval_mode?: string | null
          approved_at?: string | null
          approved_by?: string | null
          brand?: NonNullable<Json>
          country_code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          model?: string | null
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          scope?: NonNullable<Json>
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      event_host_enquiries: {
        Row: {
          country: string | null
          created_at: string
          email: string
          id: string
          message: string
          name: string
          organisation: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          organisation?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          organisation?: string | null
        }
        Relationships: []
      }
      event_links: {
        Row: {
          event_id: string
          id: string
          kind: string
          label: string | null
          ref: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          kind: string
          label?: string | null
          ref: string
        }
        Update: {
          event_id?: string
          id?: string
          kind?: string
          label?: string | null
          ref?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_links_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_media: {
        Row: {
          caption: string | null
          created_at: string
          credit: string | null
          event_id: string
          id: string
          kind: string
          position: number
          url: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          credit?: string | null
          event_id: string
          id?: string
          kind?: string
          position?: number
          url: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          credit?: string | null
          event_id?: string
          id?: string
          kind?: string
          position?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_media_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_partners: {
        Row: {
          event_id: string
          id: string
          logo_url: string | null
          name: string
          position: number
          tier: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          logo_url?: string | null
          name: string
          position?: number
          tier?: string | null
          url?: string | null
        }
        Update: {
          event_id?: string
          id?: string
          logo_url?: string | null
          name?: string
          position?: number
          tier?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_partners_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          attended: boolean
          checked_in_at: string | null
          checkin_token: string
          country: string | null
          created_at: string
          email: string
          email_norm: string | null
          event_id: string
          id: string
          name: string
          needs: string | null
          organisation: string | null
          role: string | null
          source: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attended?: boolean
          checked_in_at?: string | null
          checkin_token?: string
          country?: string | null
          created_at?: string
          email: string
          email_norm?: never
          event_id: string
          id?: string
          name: string
          needs?: string | null
          organisation?: string | null
          role?: string | null
          source?: string | null
          status?: string
        }
        Update: {
          attended?: boolean
          checked_in_at?: string | null
          checkin_token?: string
          country?: string | null
          created_at?: string
          email?: string
          email_norm?: never
          event_id?: string
          id?: string
          name?: string
          needs?: string | null
          organisation?: string | null
          role?: string | null
          source?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_series: {
        Row: {
          colour: string
          created_at: string
          id: string
          last_synced_at: string | null
          logo_url: string | null
          name: string
          position: number
          sector: string | null
          short_name: string | null
          site_url: string
          slug: string
          summary: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          colour?: string
          created_at?: string
          id?: string
          last_synced_at?: string | null
          logo_url?: string | null
          name: string
          position?: number
          sector?: string | null
          short_name?: string | null
          site_url: string
          slug: string
          summary?: string | null
          updated_at?: string
        }
        Update: {
          colour?: string
          created_at?: string
          id?: string
          last_synced_at?: string | null
          logo_url?: string | null
          name?: string
          position?: number
          sector?: string | null
          short_name?: string | null
          site_url?: string
          slug?: string
          summary?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      event_sessions: {
        Row: {
          description: string | null
          event_id: string
          id: string
          position: number
          speaker_names: string[]
          starts_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          event_id: string
          id?: string
          position?: number
          speaker_names?: string[]
          starts_at?: string | null
          title: string
        }
        Update: {
          description?: string | null
          event_id?: string
          id?: string
          position?: number
          speaker_names?: string[]
          starts_at?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_site_snapshots: {
        Row: {
          applied: boolean
          extracted: NonNullable<Json>
          fetched_at: string
          id: string
          series_id: string
        }
        ComputedFields: never
        Insert: {
          applied?: boolean
          extracted?: NonNullable<Json>
          fetched_at?: string
          id?: string
          series_id: string
        }
        Update: {
          applied?: boolean
          extracted?: NonNullable<Json>
          fetched_at?: string
          id?: string
          series_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_site_snapshots_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "event_series"
            referencedColumns: ["id"]
          },
        ]
      }
      event_speakers: {
        Row: {
          event_id: string
          id: string
          name: string
          organisation: string | null
          photo_url: string | null
          position: number
          role: string | null
        }
        ComputedFields: never
        Insert: {
          event_id: string
          id?: string
          name: string
          organisation?: string | null
          photo_url?: string | null
          position?: number
          role?: string | null
        }
        Update: {
          event_id?: string
          id?: string
          name?: string
          organisation?: string | null
          photo_url?: string | null
          position?: number
          role?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_speakers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          archived: boolean
          body: string | null
          capacity: number | null
          city: string | null
          colour: string
          country_code: string | null
          created_at: string
          created_by: string | null
          date_tba: boolean
          edition_label: string | null
          ends_at: string | null
          format: string
          hero_url: string | null
          hosts: string[]
          id: string
          imported_at: string | null
          is_placeholder: boolean
          recording_url: string | null
          registration_close: string | null
          registration_url: string | null
          series_id: string | null
          site_url: string | null
          slug: string
          starts_at: string | null
          status: string
          summary: string | null
          tagline: string | null
          theme: string | null
          title: string
          updated_at: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          body?: string | null
          capacity?: number | null
          city?: string | null
          colour?: string
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          date_tba?: boolean
          edition_label?: string | null
          ends_at?: string | null
          format?: string
          hero_url?: string | null
          hosts?: string[]
          id?: string
          imported_at?: string | null
          is_placeholder?: boolean
          recording_url?: string | null
          registration_close?: string | null
          registration_url?: string | null
          series_id?: string | null
          site_url?: string | null
          slug: string
          starts_at?: string | null
          status?: string
          summary?: string | null
          tagline?: string | null
          theme?: string | null
          title: string
          updated_at?: string
          venue?: string | null
        }
        Update: {
          archived?: boolean
          body?: string | null
          capacity?: number | null
          city?: string | null
          colour?: string
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          date_tba?: boolean
          edition_label?: string | null
          ends_at?: string | null
          format?: string
          hero_url?: string | null
          hosts?: string[]
          id?: string
          imported_at?: string | null
          is_placeholder?: boolean
          recording_url?: string | null
          registration_close?: string | null
          registration_url?: string | null
          series_id?: string | null
          site_url?: string | null
          slug?: string
          starts_at?: string | null
          status?: string
          summary?: string | null
          tagline?: string | null
          theme?: string | null
          title?: string
          updated_at?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "event_series"
            referencedColumns: ["id"]
          },
        ]
      }
      exports_documents: {
        Row: {
          html: string
          id: string
          kind: string
          metadata: NonNullable<Json>
          rendered_at: string
          rendered_by: string | null
          scope_key: string | null
          source_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          html: string
          id?: string
          kind: string
          metadata?: NonNullable<Json>
          rendered_at?: string
          rendered_by?: string | null
          scope_key?: string | null
          source_id?: string | null
          title: string
        }
        Update: {
          html?: string
          id?: string
          kind?: string
          metadata?: NonNullable<Json>
          rendered_at?: string
          rendered_by?: string | null
          scope_key?: string | null
          source_id?: string | null
          title?: string
        }
        Relationships: []
      }
      exports_log: {
        Row: {
          artifact_kind: string
          artifact_ref: string | null
          classification: string
          country_code: string
          exported_at: string
          exported_by: string | null
          id: string
          watermark: string
        }
        ComputedFields: never
        Insert: {
          artifact_kind: string
          artifact_ref?: string | null
          classification?: string
          country_code: string
          exported_at?: string
          exported_by?: string | null
          id?: string
          watermark: string
        }
        Update: {
          artifact_kind?: string
          artifact_ref?: string | null
          classification?: string
          country_code?: string
          exported_at?: string
          exported_by?: string | null
          id?: string
          watermark?: string
        }
        Relationships: []
      }
      exposure_index: {
        Row: {
          confidence_grade: string
          country_code: string
          created_at: string
          decomposition: NonNullable<Json>
          id: string
          methodology_ref: string | null
          period: string
          value: number
        }
        ComputedFields: never
        Insert: {
          confidence_grade?: string
          country_code: string
          created_at?: string
          decomposition?: NonNullable<Json>
          id?: string
          methodology_ref?: string | null
          period: string
          value: number
        }
        Update: {
          confidence_grade?: string
          country_code?: string
          created_at?: string
          decomposition?: NonNullable<Json>
          id?: string
          methodology_ref?: string | null
          period?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "exposure_index_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      fdi_playbook_actions: {
        Row: {
          action: string
          country_code: string
          created_at: string
          evidence_citation: Json | null
          horizon: string
          id: string
          investor_signal: string | null
          kpi_id: string | null
          kpi_target: string | null
          ministry_id: string | null
          ministry_slug: string | null
          playbook_id: string
          sector_code: string | null
          sort_order: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          country_code: string
          created_at?: string
          evidence_citation?: Json | null
          horizon: string
          id?: string
          investor_signal?: string | null
          kpi_id?: string | null
          kpi_target?: string | null
          ministry_id?: string | null
          ministry_slug?: string | null
          playbook_id: string
          sector_code?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Update: {
          action?: string
          country_code?: string
          created_at?: string
          evidence_citation?: Json | null
          horizon?: string
          id?: string
          investor_signal?: string | null
          kpi_id?: string | null
          kpi_target?: string | null
          ministry_id?: string | null
          ministry_slug?: string | null
          playbook_id?: string
          sector_code?: string | null
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fdi_playbook_actions_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "country_kpis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fdi_playbook_actions_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fdi_playbook_actions_playbook_id_fkey"
            columns: ["playbook_id"]
            isOneToOne: false
            referencedRelation: "fdi_playbooks"
            referencedColumns: ["id"]
          },
        ]
      }
      fdi_playbooks: {
        Row: {
          ai_model: string | null
          country_code: string
          created_at: string
          created_by: string | null
          id: string
          scope: string
          sector_code: string | null
          strategy_id: string | null
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_model?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          id?: string
          scope: string
          sector_code?: string | null
          strategy_id?: string | null
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          ai_model?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          scope?: string
          sector_code?: string | null
          strategy_id?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fdi_playbooks_strategy_id_fkey"
            columns: ["strategy_id"]
            isOneToOne: false
            referencedRelation: "fdi_strategies"
            referencedColumns: ["id"]
          },
        ]
      }
      fdi_posture_snapshots: {
        Row: {
          ai_model: string | null
          capital_gap_pct_gdp: number | null
          capital_gap_usd: number | null
          citations: NonNullable<Json>
          components: NonNullable<Json>
          country_code: string
          created_at: string
          generated_at: string
          id: string
          investor_value_prop: string | null
          peer_country_codes: string[]
          posture_score: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_model?: string | null
          capital_gap_pct_gdp?: number | null
          capital_gap_usd?: number | null
          citations?: NonNullable<Json>
          components?: NonNullable<Json>
          country_code: string
          created_at?: string
          generated_at?: string
          id?: string
          investor_value_prop?: string | null
          peer_country_codes?: string[]
          posture_score: number
          updated_at?: string
        }
        Update: {
          ai_model?: string | null
          capital_gap_pct_gdp?: number | null
          capital_gap_usd?: number | null
          citations?: NonNullable<Json>
          components?: NonNullable<Json>
          country_code?: string
          created_at?: string
          generated_at?: string
          id?: string
          investor_value_prop?: string | null
          peer_country_codes?: string[]
          posture_score?: number
          updated_at?: string
        }
        Relationships: []
      }
      fdi_strategies: {
        Row: {
          actions: NonNullable<Json>
          allocation: NonNullable<Json>
          country_code: string
          created_at: string
          created_by: string | null
          fdi_threat_id: string
          id: string
          metrics: NonNullable<Json>
          name: string
          owner_country_code: string | null
          promoted_at: string | null
          promoted_scenario_id: string | null
          status: string
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          actions?: NonNullable<Json>
          allocation?: NonNullable<Json>
          country_code: string
          created_at?: string
          created_by?: string | null
          fdi_threat_id: string
          id?: string
          metrics?: NonNullable<Json>
          name: string
          owner_country_code?: string | null
          promoted_at?: string | null
          promoted_scenario_id?: string | null
          status?: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          actions?: NonNullable<Json>
          allocation?: NonNullable<Json>
          country_code?: string
          created_at?: string
          created_by?: string | null
          fdi_threat_id?: string
          id?: string
          metrics?: NonNullable<Json>
          name?: string
          owner_country_code?: string | null
          promoted_at?: string | null
          promoted_scenario_id?: string | null
          status?: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "fdi_strategies_fdi_threat_id_fkey"
            columns: ["fdi_threat_id"]
            isOneToOne: false
            referencedRelation: "fdi_threats"
            referencedColumns: ["id"]
          },
        ]
      }
      fdi_threats: {
        Row: {
          brief: NonNullable<Json>
          country_code: string
          created_at: string
          created_by: string | null
          horizon_years: number
          id: string
          name: string
          onset: string
          owner_country_code: string | null
          severity_pct: number
          target_sector_codes: string[]
          threat_type: string
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          brief?: NonNullable<Json>
          country_code: string
          created_at?: string
          created_by?: string | null
          horizon_years?: number
          id?: string
          name: string
          onset?: string
          owner_country_code?: string | null
          severity_pct?: number
          target_sector_codes?: string[]
          threat_type: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          brief?: NonNullable<Json>
          country_code?: string
          created_at?: string
          created_by?: string | null
          horizon_years?: number
          id?: string
          name?: string
          onset?: string
          owner_country_code?: string | null
          severity_pct?: number
          target_sector_codes?: string[]
          threat_type?: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: []
      }
      fdi_transition_theses: {
        Row: {
          ai_model: string | null
          angles: NonNullable<Json>
          citations: NonNullable<Json>
          country_code: string
          created_at: string
          id: string
          investor_archetypes: NonNullable<Json>
          precedents: NonNullable<Json>
          sector_code: string
          thesis: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_model?: string | null
          angles?: NonNullable<Json>
          citations?: NonNullable<Json>
          country_code: string
          created_at?: string
          id?: string
          investor_archetypes?: NonNullable<Json>
          precedents?: NonNullable<Json>
          sector_code: string
          thesis: string
          updated_at?: string
        }
        Update: {
          ai_model?: string | null
          angles?: NonNullable<Json>
          citations?: NonNullable<Json>
          country_code?: string
          created_at?: string
          id?: string
          investor_archetypes?: NonNullable<Json>
          precedents?: NonNullable<Json>
          sector_code?: string
          thesis?: string
          updated_at?: string
        }
        Relationships: []
      }
      field_collections: {
        Row: {
          access: string
          closes_at: string | null
          country_code: string
          created_at: string
          id: string
          instrument_id: string | null
          instrument_version: number | null
          mode: string
          open_enabled: boolean
          open_token: string | null
          opens_at: string | null
          public_token: string | null
          response_cap: number | null
          status: string
          study_id: string
          target_n: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access?: string
          closes_at?: string | null
          country_code: string
          created_at?: string
          id?: string
          instrument_id?: string | null
          instrument_version?: number | null
          mode?: string
          open_enabled?: boolean
          open_token?: string | null
          opens_at?: string | null
          public_token?: string | null
          response_cap?: number | null
          status?: string
          study_id: string
          target_n?: number | null
          updated_at?: string
        }
        Update: {
          access?: string
          closes_at?: string | null
          country_code?: string
          created_at?: string
          id?: string
          instrument_id?: string | null
          instrument_version?: number | null
          mode?: string
          open_enabled?: boolean
          open_token?: string | null
          opens_at?: string | null
          public_token?: string | null
          response_cap?: number | null
          status?: string
          study_id?: string
          target_n?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "field_collections_instrument_id_fkey"
            columns: ["instrument_id"]
            isOneToOne: false
            referencedRelation: "field_instruments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_collections_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      field_ingest_batches: {
        Row: {
          collection_id: string | null
          committed_at: string | null
          committed_count: number
          country_code: string
          created_at: string
          created_by: string | null
          file_hash: string | null
          filename: string | null
          flagged_count: number
          id: string
          instrument_id: string | null
          instrument_version: number | null
          kind: string
          mapped_count: number
          mapping: NonNullable<Json>
          mime_type: string | null
          notes: string | null
          row_count: number
          session_id: string | null
          source: string
          staged: NonNullable<Json>
          status: string
          storage_path: string | null
          study_id: string
          unmapped_count: number
          updated_at: string
          warnings: NonNullable<Json>
          wave_id: string | null
        }
        ComputedFields: never
        Insert: {
          collection_id?: string | null
          committed_at?: string | null
          committed_count?: number
          country_code: string
          created_at?: string
          created_by?: string | null
          file_hash?: string | null
          filename?: string | null
          flagged_count?: number
          id?: string
          instrument_id?: string | null
          instrument_version?: number | null
          kind?: string
          mapped_count?: number
          mapping?: NonNullable<Json>
          mime_type?: string | null
          notes?: string | null
          row_count?: number
          session_id?: string | null
          source?: string
          staged?: NonNullable<Json>
          status?: string
          storage_path?: string | null
          study_id: string
          unmapped_count?: number
          updated_at?: string
          warnings?: NonNullable<Json>
          wave_id?: string | null
        }
        Update: {
          collection_id?: string | null
          committed_at?: string | null
          committed_count?: number
          country_code?: string
          created_at?: string
          created_by?: string | null
          file_hash?: string | null
          filename?: string | null
          flagged_count?: number
          id?: string
          instrument_id?: string | null
          instrument_version?: number | null
          kind?: string
          mapped_count?: number
          mapping?: NonNullable<Json>
          mime_type?: string | null
          notes?: string | null
          row_count?: number
          session_id?: string | null
          source?: string
          staged?: NonNullable<Json>
          status?: string
          storage_path?: string | null
          study_id?: string
          unmapped_count?: number
          updated_at?: string
          warnings?: NonNullable<Json>
          wave_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "field_ingest_batches_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "field_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_ingest_batches_instrument_id_fkey"
            columns: ["instrument_id"]
            isOneToOne: false
            referencedRelation: "field_instruments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_ingest_batches_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "field_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_ingest_batches_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      field_instruments: {
        Row: {
          country_code: string
          created_at: string
          generated_by: string | null
          id: string
          intro: string | null
          kind: string
          outro: string | null
          questions: NonNullable<Json>
          study_id: string
          title: string | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          generated_by?: string | null
          id?: string
          intro?: string | null
          kind?: string
          outro?: string | null
          questions?: NonNullable<Json>
          study_id: string
          title?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          country_code?: string
          created_at?: string
          generated_by?: string | null
          id?: string
          intro?: string | null
          kind?: string
          outro?: string | null
          questions?: NonNullable<Json>
          study_id?: string
          title?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "field_instruments_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      field_responses: {
        Row: {
          answers: NonNullable<Json>
          collection_id: string
          completion_rate: number | null
          country_code: string
          created_at: string
          id: string
          ingest_batch_id: string | null
          ingested_to_corpus_at: string | null
          instrument_version: number | null
          invitation_id: string | null
          participant_code: string
          source: string
          study_id: string
          submitted_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          collection_id: string
          completion_rate?: number | null
          country_code: string
          created_at?: string
          id?: string
          ingest_batch_id?: string | null
          ingested_to_corpus_at?: string | null
          instrument_version?: number | null
          invitation_id?: string | null
          participant_code: string
          source?: string
          study_id: string
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          collection_id?: string
          completion_rate?: number | null
          country_code?: string
          created_at?: string
          id?: string
          ingest_batch_id?: string | null
          ingested_to_corpus_at?: string | null
          instrument_version?: number | null
          invitation_id?: string | null
          participant_code?: string
          source?: string
          study_id?: string
          submitted_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "field_responses_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "field_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_responses_ingest_batch_id_fkey"
            columns: ["ingest_batch_id"]
            isOneToOne: false
            referencedRelation: "field_ingest_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_responses_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "research_invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_responses_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      field_session_attendees: {
        Row: {
          attended: boolean | null
          contact_id: string
          country_code: string
          created_at: string
          participant_code: string | null
          rsvp: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          attended?: boolean | null
          contact_id: string
          country_code: string
          created_at?: string
          participant_code?: string | null
          rsvp?: string
          session_id: string
        }
        Update: {
          attended?: boolean | null
          contact_id?: string
          country_code?: string
          created_at?: string
          participant_code?: string | null
          rsvp?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "field_session_attendees_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "research_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "field_session_attendees_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "field_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      field_sessions: {
        Row: {
          country_code: string
          created_at: string
          duration_minutes: number | null
          id: string
          ingested_to_corpus_at: string | null
          join_url: string | null
          method: string
          moderator: string | null
          notes: string | null
          recording_path: string | null
          scheduled_at: string | null
          status: string
          study_id: string
          title: string
          transcript: string | null
          updated_at: string
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          ingested_to_corpus_at?: string | null
          join_url?: string | null
          method?: string
          moderator?: string | null
          notes?: string | null
          recording_path?: string | null
          scheduled_at?: string | null
          status?: string
          study_id: string
          title: string
          transcript?: string | null
          updated_at?: string
          venue?: string | null
        }
        Update: {
          country_code?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          ingested_to_corpus_at?: string | null
          join_url?: string | null
          method?: string
          moderator?: string | null
          notes?: string | null
          recording_path?: string | null
          scheduled_at?: string | null
          status?: string
          study_id?: string
          title?: string
          transcript?: string | null
          updated_at?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "field_sessions_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      figure_snapshots: {
        Row: {
          ai_explanation: string | null
          citations: NonNullable<Json>
          confidence_grade: string | null
          country_code: string
          created_at: string
          created_by: string
          figure_kind: string
          figure_ref: NonNullable<Json>
          id: string
          label: string
          note: string | null
          scope: string
          scope_ref: string | null
          source_snapshot: NonNullable<Json>
          unit: string | null
          value: number | null
        }
        ComputedFields: never
        Insert: {
          ai_explanation?: string | null
          citations?: NonNullable<Json>
          confidence_grade?: string | null
          country_code: string
          created_at?: string
          created_by: string
          figure_kind: string
          figure_ref: NonNullable<Json>
          id?: string
          label: string
          note?: string | null
          scope?: string
          scope_ref?: string | null
          source_snapshot?: NonNullable<Json>
          unit?: string | null
          value?: number | null
        }
        Update: {
          ai_explanation?: string | null
          citations?: NonNullable<Json>
          confidence_grade?: string | null
          country_code?: string
          created_at?: string
          created_by?: string
          figure_kind?: string
          figure_ref?: NonNullable<Json>
          id?: string
          label?: string
          note?: string | null
          scope?: string
          scope_ref?: string | null
          source_snapshot?: NonNullable<Json>
          unit?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "figure_snapshots_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      galleries: {
        Row: {
          category_id: string
          cover_url: string | null
          created_at: string
          id: string
          label: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          cover_url?: string | null
          created_at?: string
          id?: string
          label: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category_id?: string
          cover_url?: string | null
          created_at?: string
          id?: string
          label?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "galleries_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          created_at: string
          gallery_id: string
          id: string
          kind: string
          label: string | null
          media_asset_id: string | null
          sort_order: number
          storage_path: string | null
          thumbnail_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gallery_id: string
          id?: string
          kind: string
          label?: string | null
          media_asset_id?: string | null
          sort_order?: number
          storage_path?: string | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          gallery_id?: string
          id?: string
          kind?: string
          label?: string | null
          media_asset_id?: string | null
          sort_order?: number
          storage_path?: string | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_items_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "galleries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_items_media_asset_id_fkey"
            columns: ["media_asset_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_cycles: {
        Row: {
          commentary: string | null
          created_at: string
          created_by: string | null
          figures: NonNullable<Json>
          id: string
          kpi_id: string
          period: string
          snapshot_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commentary?: string | null
          created_at?: string
          created_by?: string | null
          figures?: NonNullable<Json>
          id?: string
          kpi_id: string
          period: string
          snapshot_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          commentary?: string | null
          created_at?: string
          created_by?: string | null
          figures?: NonNullable<Json>
          id?: string
          kpi_id?: string
          period?: string
          snapshot_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_cycles_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
        ]
      }
      government_offices: {
        Row: {
          appointed_on: string | null
          bio: string | null
          citations: NonNullable<Json>
          confidence: string
          contact: NonNullable<Json>
          country_code: string
          created_at: string
          holder_name: string | null
          id: string
          ministry_slug: string | null
          office_key: string
          origin: string
          party: string | null
          portfolio: string
          portrait_url: string | null
          precedence: number
          source_url: string | null
          status: string
          title: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          appointed_on?: string | null
          bio?: string | null
          citations?: NonNullable<Json>
          confidence?: string
          contact?: NonNullable<Json>
          country_code: string
          created_at?: string
          holder_name?: string | null
          id?: string
          ministry_slug?: string | null
          office_key: string
          origin?: string
          party?: string | null
          portfolio?: string
          portrait_url?: string | null
          precedence?: number
          source_url?: string | null
          status?: string
          title: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          visibility?: string
        }
        Update: {
          appointed_on?: string | null
          bio?: string | null
          citations?: NonNullable<Json>
          confidence?: string
          contact?: NonNullable<Json>
          country_code?: string
          created_at?: string
          holder_name?: string | null
          id?: string
          ministry_slug?: string | null
          office_key?: string
          origin?: string
          party?: string | null
          portfolio?: string
          portrait_url?: string | null
          precedence?: number
          source_url?: string | null
          status?: string
          title?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          visibility?: string
        }
        Relationships: []
      }
      grade_alerts: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          country_code: string
          created_at: string
          id: string
          new_grade: string
          previous_grade: string | null
          reason: string | null
          sector_code: string | null
          series_id: string | null
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          country_code: string
          created_at?: string
          id?: string
          new_grade: string
          previous_grade?: string | null
          reason?: string | null
          sector_code?: string | null
          series_id?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          country_code?: string
          created_at?: string
          id?: string
          new_grade?: string
          previous_grade?: string | null
          reason?: string | null
          sector_code?: string | null
          series_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "grade_alerts_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grade_alerts_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series_freshness"
            referencedColumns: ["series_id"]
          },
        ]
      }
      harvest_runs: {
        Row: {
          cadence_slot: string
          counts: NonNullable<Json>
          failures: NonNullable<Json>
          finished_at: string | null
          id: string
          scope_key: string
          started_at: string
        }
        ComputedFields: never
        Insert: {
          cadence_slot: string
          counts?: NonNullable<Json>
          failures?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          scope_key: string
          started_at?: string
        }
        Update: {
          cadence_slot?: string
          counts?: NonNullable<Json>
          failures?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          scope_key?: string
          started_at?: string
        }
        Relationships: []
      }
      idle_images: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          image_url: string
          media_asset_id: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url: string
          media_asset_id?: string | null
          sort_order?: number
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string
          media_asset_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "idle_images_media_asset_id_fkey"
            columns: ["media_asset_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      index_evidence: {
        Row: {
          country_code: string
          created_at: string
          document_date: string | null
          document_title: string
          document_url: string
          entered_by: string | null
          grade: string
          id: string
          index_code: string
          indicator_code: string
          notes: string | null
          period: string
          publisher: string
          updated_at: string
          value: number
          verified: boolean
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          document_date?: string | null
          document_title: string
          document_url: string
          entered_by?: string | null
          grade: string
          id?: string
          index_code: string
          indicator_code: string
          notes?: string | null
          period: string
          publisher: string
          updated_at?: string
          value: number
          verified?: boolean
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          country_code?: string
          created_at?: string
          document_date?: string | null
          document_title?: string
          document_url?: string
          entered_by?: string | null
          grade?: string
          id?: string
          index_code?: string
          indicator_code?: string
          notes?: string | null
          period?: string
          publisher?: string
          updated_at?: string
          value?: number
          verified?: boolean
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "index_evidence_index_code_indicator_code_fkey"
            columns: ["index_code", "indicator_code"]
            isOneToOne: false
            referencedRelation: "index_indicators"
            referencedColumns: ["index_code", "code"]
          },
        ]
      }
      index_indicators: {
        Row: {
          age_tolerance_years: number
          band_high: number | null
          band_low: number | null
          code: string
          fallback: string | null
          goal_best: number
          goal_worst: number
          index_code: string
          indicator_type: string
          licence: string
          licence_status: string
          log_scale: boolean
          name: string
          notes: string | null
          pillar_code: string
          position: number
          source_code: string | null
          source_kind: string
          source_org: string
          source_url: string | null
          status: string
          unit: string
          weight: number
          window_kind: string
        }
        ComputedFields: never
        Insert: {
          age_tolerance_years?: number
          band_high?: number | null
          band_low?: number | null
          code: string
          fallback?: string | null
          goal_best: number
          goal_worst: number
          index_code: string
          indicator_type?: string
          licence: string
          licence_status?: string
          log_scale?: boolean
          name: string
          notes?: string | null
          pillar_code: string
          position: number
          source_code?: string | null
          source_kind: string
          source_org: string
          source_url?: string | null
          status?: string
          unit?: string
          weight?: number
          window_kind?: string
        }
        Update: {
          age_tolerance_years?: number
          band_high?: number | null
          band_low?: number | null
          code?: string
          fallback?: string | null
          goal_best?: number
          goal_worst?: number
          index_code?: string
          indicator_type?: string
          licence?: string
          licence_status?: string
          log_scale?: boolean
          name?: string
          notes?: string | null
          pillar_code?: string
          position?: number
          source_code?: string | null
          source_kind?: string
          source_org?: string
          source_url?: string | null
          status?: string
          unit?: string
          weight?: number
          window_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "index_indicators_index_code_fkey"
            columns: ["index_code"]
            isOneToOne: false
            referencedRelation: "index_specs"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "index_indicators_index_code_pillar_code_fkey"
            columns: ["index_code", "pillar_code"]
            isOneToOne: false
            referencedRelation: "index_pillars"
            referencedColumns: ["index_code", "code"]
          },
        ]
      }
      index_inputs: {
        Row: {
          age_years: number | null
          country_code: string
          excluded_reason: string | null
          grade: string | null
          id: string
          index_code: string
          indicator_code: string
          licence: string | null
          method: string | null
          origin: string
          period: string | null
          raw_value: number | null
          retrieved_at: string
          run_id: string
          score: number | null
          snapshot_at: string | null
          source_kind: string
          source_ok: boolean
          source_org: string | null
          source_url: string | null
          value_used: number | null
        }
        ComputedFields: never
        Insert: {
          age_years?: number | null
          country_code: string
          excluded_reason?: string | null
          grade?: string | null
          id?: string
          index_code: string
          indicator_code: string
          licence?: string | null
          method?: string | null
          origin?: string
          period?: string | null
          raw_value?: number | null
          retrieved_at?: string
          run_id: string
          score?: number | null
          snapshot_at?: string | null
          source_kind: string
          source_ok?: boolean
          source_org?: string | null
          source_url?: string | null
          value_used?: number | null
        }
        Update: {
          age_years?: number | null
          country_code?: string
          excluded_reason?: string | null
          grade?: string | null
          id?: string
          index_code?: string
          indicator_code?: string
          licence?: string | null
          method?: string | null
          origin?: string
          period?: string | null
          raw_value?: number | null
          retrieved_at?: string
          run_id?: string
          score?: number | null
          snapshot_at?: string | null
          source_kind?: string
          source_ok?: boolean
          source_org?: string | null
          source_url?: string | null
          value_used?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "index_inputs_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "index_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      index_pillars: {
        Row: {
          code: string
          index_code: string
          name: string
          position: number
          weight: number
        }
        ComputedFields: never
        Insert: {
          code: string
          index_code: string
          name: string
          position: number
          weight?: number
        }
        Update: {
          code?: string
          index_code?: string
          name?: string
          position?: number
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "index_pillars_index_code_fkey"
            columns: ["index_code"]
            isOneToOne: false
            referencedRelation: "index_specs"
            referencedColumns: ["code"]
          },
        ]
      }
      index_releases: {
        Row: {
          changelog: NonNullable<Json>
          created_at: string
          id: string
          kind: string
          label: string
          notes: string | null
          published_at: string | null
          run_id: string
          signed_off_by: string[]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          changelog?: NonNullable<Json>
          created_at?: string
          id?: string
          kind: string
          label: string
          notes?: string | null
          published_at?: string | null
          run_id: string
          signed_off_by?: string[]
          status?: string
          updated_at?: string
        }
        Update: {
          changelog?: NonNullable<Json>
          created_at?: string
          id?: string
          kind?: string
          label?: string
          notes?: string | null
          published_at?: string | null
          run_id?: string
          signed_off_by?: string[]
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "index_releases_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: true
            referencedRelation: "index_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      index_runs: {
        Row: {
          data_cutoff: string
          error: string | null
          finished_at: string | null
          id: string
          method_versions: NonNullable<Json>
          mode: string
          started_at: string
          started_by: string | null
          stats: NonNullable<Json>
          status: string
          trigger: string
        }
        ComputedFields: never
        Insert: {
          data_cutoff?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          method_versions?: NonNullable<Json>
          mode: string
          started_at?: string
          started_by?: string | null
          stats?: NonNullable<Json>
          status?: string
          trigger: string
        }
        Update: {
          data_cutoff?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          method_versions?: NonNullable<Json>
          mode?: string
          started_at?: string
          started_by?: string | null
          stats?: NonNullable<Json>
          status?: string
          trigger?: string
        }
        Relationships: []
      }
      index_scores: {
        Row: {
          country_code: string
          coverage: NonNullable<Json>
          id: string
          index_code: string
          method_version: number
          not_scored_reason: string | null
          pillar_scores: NonNullable<Json>
          rank: number | null
          run_id: string
          score: number | null
          sextant: number | null
          sextant_band: string | null
          sextant_parts: NonNullable<Json>
          status: string
          weakest_grade: string | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          coverage?: NonNullable<Json>
          id?: string
          index_code: string
          method_version: number
          not_scored_reason?: string | null
          pillar_scores?: NonNullable<Json>
          rank?: number | null
          run_id: string
          score?: number | null
          sextant?: number | null
          sextant_band?: string | null
          sextant_parts?: NonNullable<Json>
          status: string
          weakest_grade?: string | null
        }
        Update: {
          country_code?: string
          coverage?: NonNullable<Json>
          id?: string
          index_code?: string
          method_version?: number
          not_scored_reason?: string | null
          pillar_scores?: NonNullable<Json>
          rank?: number | null
          run_id?: string
          score?: number | null
          sextant?: number | null
          sextant_band?: string | null
          sextant_parts?: NonNullable<Json>
          status?: string
          weakest_grade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "index_scores_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "index_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      index_source_snapshots: {
        Row: {
          country_code: string
          grade: string | null
          observations: NonNullable<Json>
          retrieved_at: string
          run_id: string | null
          source_code: string
          source_kind: string
          source_org: string | null
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          grade?: string | null
          observations?: NonNullable<Json>
          retrieved_at?: string
          run_id?: string | null
          source_code: string
          source_kind: string
          source_org?: string | null
          source_url?: string | null
        }
        Update: {
          country_code?: string
          grade?: string | null
          observations?: NonNullable<Json>
          retrieved_at?: string
          run_id?: string | null
          source_code?: string
          source_kind?: string
          source_org?: string | null
          source_url?: string | null
        }
        Relationships: []
      }
      index_specs: {
        Row: {
          aggregation: string
          benchmark: string
          code: string
          external_composite_cap: number
          method_status: string
          method_version: number
          name: string
          pillar_coverage_min: number
          pillar_label: string
          position: number
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aggregation?: string
          benchmark: string
          code: string
          external_composite_cap?: number
          method_status?: string
          method_version?: number
          name: string
          pillar_coverage_min?: number
          pillar_label: string
          position: number
          question: string
          updated_at?: string
        }
        Update: {
          aggregation?: string
          benchmark?: string
          code?: string
          external_composite_cap?: number
          method_status?: string
          method_version?: number
          name?: string
          pillar_coverage_min?: number
          pillar_label?: string
          position?: number
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      instance_bindings: {
        Row: {
          country_code: string
          created_at: string
          id: string
          is_default: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          id?: string
          is_default?: boolean
          user_id: string
        }
        Update: {
          country_code?: string
          created_at?: string
          id?: string
          is_default?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "instance_bindings_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      instance_config: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value_json: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value_json: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value_json?: NonNullable<Json>
        }
        Relationships: []
      }
      intake_items: {
        Row: {
          countries: string[]
          created_at: string
          duplicate_of: string | null
          final_weight: number | null
          first_to_report: boolean
          flag_note: string | null
          flagged_at: string | null
          flagged_by: string | null
          harvest_run_id: string | null
          id: string
          is_economic: boolean | null
          is_political: boolean | null
          link_checked_at: string | null
          link_final_url: string | null
          link_status: string | null
          mentions_government: boolean | null
          metadata: NonNullable<Json>
          pinned_at: string | null
          pinned_by: string | null
          priority_factors: Json | null
          priority_override: number | null
          priority_raised_from: number | null
          priority_raised_reason: string | null
          priority_score: number | null
          proposed_weight: number
          reach: number | null
          recommendation: string | null
          review_verdict: string | null
          review_verdict_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          scope: string | null
          scope_key: string
          sector_code: string
          sentiment: number | null
          severity: number | null
          source_feed_id: string | null
          source_id: string | null
          source_strength: number | null
          source_tier: number | null
          state: string
          story_key: string | null
          story_primary: boolean
          summary: string | null
          tags: string[]
          topic: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          countries?: string[]
          created_at?: string
          duplicate_of?: string | null
          final_weight?: number | null
          first_to_report?: boolean
          flag_note?: string | null
          flagged_at?: string | null
          flagged_by?: string | null
          harvest_run_id?: string | null
          id?: string
          is_economic?: boolean | null
          is_political?: boolean | null
          link_checked_at?: string | null
          link_final_url?: string | null
          link_status?: string | null
          mentions_government?: boolean | null
          metadata?: NonNullable<Json>
          pinned_at?: string | null
          pinned_by?: string | null
          priority_factors?: Json | null
          priority_override?: number | null
          priority_raised_from?: number | null
          priority_raised_reason?: string | null
          priority_score?: number | null
          proposed_weight?: number
          reach?: number | null
          recommendation?: string | null
          review_verdict?: string | null
          review_verdict_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scope?: string | null
          scope_key: string
          sector_code: string
          sentiment?: number | null
          severity?: number | null
          source_feed_id?: string | null
          source_id?: string | null
          source_strength?: number | null
          source_tier?: number | null
          state?: string
          story_key?: string | null
          story_primary?: boolean
          summary?: string | null
          tags?: string[]
          topic: string
          url?: string | null
        }
        Update: {
          countries?: string[]
          created_at?: string
          duplicate_of?: string | null
          final_weight?: number | null
          first_to_report?: boolean
          flag_note?: string | null
          flagged_at?: string | null
          flagged_by?: string | null
          harvest_run_id?: string | null
          id?: string
          is_economic?: boolean | null
          is_political?: boolean | null
          link_checked_at?: string | null
          link_final_url?: string | null
          link_status?: string | null
          mentions_government?: boolean | null
          metadata?: NonNullable<Json>
          pinned_at?: string | null
          pinned_by?: string | null
          priority_factors?: Json | null
          priority_override?: number | null
          priority_raised_from?: number | null
          priority_raised_reason?: string | null
          priority_score?: number | null
          proposed_weight?: number
          reach?: number | null
          recommendation?: string | null
          review_verdict?: string | null
          review_verdict_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scope?: string | null
          scope_key?: string
          sector_code?: string
          sentiment?: number | null
          severity?: number | null
          source_feed_id?: string | null
          source_id?: string | null
          source_strength?: number | null
          source_tier?: number | null
          state?: string
          story_key?: string | null
          story_primary?: boolean
          summary?: string | null
          tags?: string[]
          topic?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intake_items_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "intake_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intake_items_harvest_run_id_fkey"
            columns: ["harvest_run_id"]
            isOneToOne: false
            referencedRelation: "harvest_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intake_items_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      investment_packages: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          content: NonNullable<Json>
          country_code: string
          created_at: string
          created_by: string | null
          facts: NonNullable<Json>
          id: string
          kind: string
          model: string | null
          project_id: string
          project_version: number
          status: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          content: NonNullable<Json>
          country_code: string
          created_at?: string
          created_by?: string | null
          facts?: NonNullable<Json>
          id?: string
          kind: string
          model?: string | null
          project_id: string
          project_version: number
          status?: string
          version: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          content?: NonNullable<Json>
          country_code?: string
          created_at?: string
          created_by?: string | null
          facts?: NonNullable<Json>
          id?: string
          kind?: string
          model?: string | null
          project_id?: string
          project_version?: number
          status?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "investment_packages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      investment_project_compliance: {
        Row: {
          aml_cleared_at: string | null
          aml_cleared_by: string | null
          aml_reference: string | null
          aml_status: string
          beneficial_owners: NonNullable<Json>
          country_code: string
          created_at: string
          notes: string | null
          project_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          aml_cleared_at?: string | null
          aml_cleared_by?: string | null
          aml_reference?: string | null
          aml_status?: string
          beneficial_owners?: NonNullable<Json>
          country_code: string
          created_at?: string
          notes?: string | null
          project_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          aml_cleared_at?: string | null
          aml_cleared_by?: string | null
          aml_reference?: string | null
          aml_status?: string
          beneficial_owners?: NonNullable<Json>
          country_code?: string
          created_at?: string
          notes?: string | null
          project_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investment_project_compliance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      investment_project_media: {
        Row: {
          caption: string | null
          country_code: string
          created_at: string
          created_by: string | null
          id: string
          is_cover: boolean
          kind: string
          mime: string
          project_id: string
          sort: number
          storage_path: string
          title: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_cover?: boolean
          kind: string
          mime: string
          project_id: string
          sort?: number
          storage_path: string
          title: string
        }
        Update: {
          caption?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_cover?: boolean
          kind?: string
          mime?: string
          project_id?: string
          sort?: number
          storage_path?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "investment_project_media_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      investment_projects: {
        Row: {
          aml_cleared: boolean
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          beneficial_owners: string | null
          bo_disclosed: boolean
          capex_usd: number | null
          climate_alignment: string | null
          country_code: string
          created_at: string
          created_by: string | null
          es_category: string | null
          feasibility_done: boolean
          id: string
          is_sample: boolean
          land_secured: boolean
          returned_at: string | null
          returned_by: string | null
          returned_note: string | null
          revenue_model: string | null
          risks: string | null
          sector: string | null
          sponsor: string | null
          stage: string
          structure: string | null
          submitted_at: string | null
          submitted_by: string | null
          summary: string | null
          title: string
          updated_at: string
          version: number
          investment_readiness: number | null
        }
        ComputedFields: "investment_readiness"
        Insert: {
          aml_cleared?: boolean
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          beneficial_owners?: string | null
          bo_disclosed?: boolean
          capex_usd?: number | null
          climate_alignment?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          es_category?: string | null
          feasibility_done?: boolean
          id?: string
          is_sample?: boolean
          land_secured?: boolean
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          revenue_model?: string | null
          risks?: string | null
          sector?: string | null
          sponsor?: string | null
          stage?: string
          structure?: string | null
          submitted_at?: string | null
          submitted_by?: string | null
          summary?: string | null
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          aml_cleared?: boolean
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          beneficial_owners?: string | null
          bo_disclosed?: boolean
          capex_usd?: number | null
          climate_alignment?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          es_category?: string | null
          feasibility_done?: boolean
          id?: string
          is_sample?: boolean
          land_secured?: boolean
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          revenue_model?: string | null
          risks?: string | null
          sector?: string | null
          sponsor?: string | null
          stage?: string
          structure?: string | null
          submitted_at?: string | null
          submitted_by?: string | null
          summary?: string | null
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      investment_share_links: {
        Row: {
          allow_interest: boolean
          country_code: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          include_packages: string[]
          label: string
          last_viewed_at: string | null
          max_views: number | null
          project_id: string
          revoked_at: string | null
          revoked_by: string | null
          token_hash: string
          token_hint: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          allow_interest?: boolean
          country_code: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          include_packages?: string[]
          label: string
          last_viewed_at?: string | null
          max_views?: number | null
          project_id: string
          revoked_at?: string | null
          revoked_by?: string | null
          token_hash: string
          token_hint: string
          view_count?: number
        }
        Update: {
          allow_interest?: boolean
          country_code?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          include_packages?: string[]
          label?: string
          last_viewed_at?: string | null
          max_views?: number | null
          project_id?: string
          revoked_at?: string | null
          revoked_by?: string | null
          token_hash?: string
          token_hint?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "investment_share_links_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      investment_share_views: {
        Row: {
          country_code: string
          event: string
          id: string
          link_id: string
          referrer: string | null
          user_agent: string | null
          viewed_at: string
          visitor_hash: string | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          event?: string
          id?: string
          link_id: string
          referrer?: string | null
          user_agent?: string | null
          viewed_at?: string
          visitor_hash?: string | null
        }
        Update: {
          country_code?: string
          event?: string
          id?: string
          link_id?: string
          referrer?: string | null
          user_agent?: string | null
          viewed_at?: string
          visitor_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investment_share_views_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "investment_share_links"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_interests: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          country_code: string
          created_at: string
          id: string
          indicative_amount_usd: number | null
          investor_id: string | null
          lost_reason: string | null
          message: string | null
          nda_signed_at: string | null
          next_step: string | null
          next_step_due: string | null
          organisation: string | null
          owner_id: string | null
          project_id: string
          share_link_id: string | null
          source: string
          stage: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          country_code: string
          created_at?: string
          id?: string
          indicative_amount_usd?: number | null
          investor_id?: string | null
          lost_reason?: string | null
          message?: string | null
          nda_signed_at?: string | null
          next_step?: string | null
          next_step_due?: string | null
          organisation?: string | null
          owner_id?: string | null
          project_id: string
          share_link_id?: string | null
          source?: string
          stage?: string
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          country_code?: string
          created_at?: string
          id?: string
          indicative_amount_usd?: number | null
          investor_id?: string | null
          lost_reason?: string | null
          message?: string | null
          nda_signed_at?: string | null
          next_step?: string | null
          next_step_due?: string | null
          organisation?: string | null
          owner_id?: string | null
          project_id?: string
          share_link_id?: string | null
          source?: string
          stage?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "investor_interests_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "investors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investor_interests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investor_interests_share_link_id_fkey"
            columns: ["share_link_id"]
            isOneToOne: false
            referencedRelation: "investment_share_links"
            referencedColumns: ["id"]
          },
        ]
      }
      investors: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          country_code: string
          created_at: string
          created_by: string | null
          hq_country: string | null
          id: string
          kind: string
          kyc_status: string
          name: string
          notes: string | null
          sectors: string[]
          ticket_max_usd: number | null
          ticket_min_usd: number | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          hq_country?: string | null
          id?: string
          kind?: string
          kyc_status?: string
          name: string
          notes?: string | null
          sectors?: string[]
          ticket_max_usd?: number | null
          ticket_min_usd?: number | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          hq_country?: string | null
          id?: string
          kind?: string
          kyc_status?: string
          name?: string
          notes?: string | null
          sectors?: string[]
          ticket_max_usd?: number | null
          ticket_min_usd?: number | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          country_code: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          note: string | null
          revoked_at: string | null
          role: Database["public"]["Enums"]["app_role"]
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          country_code?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          note?: string | null
          revoked_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          token: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          country_code?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          note?: string | null
          revoked_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      items: {
        Row: {
          category: string
          created_at: string
          favicon_asset_id: string | null
          favicon_url: string | null
          id: string
          label: string
          pdf_storage_path: string | null
          sort_order: number
          thumbnail_error: string | null
          thumbnail_status: string
          thumbnail_updated_at: string | null
          thumbnail_url: string | null
          tooltip: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          favicon_asset_id?: string | null
          favicon_url?: string | null
          id?: string
          label: string
          pdf_storage_path?: string | null
          sort_order?: number
          thumbnail_error?: string | null
          thumbnail_status?: string
          thumbnail_updated_at?: string | null
          thumbnail_url?: string | null
          tooltip?: string | null
          url: string
        }
        Update: {
          category?: string
          created_at?: string
          favicon_asset_id?: string | null
          favicon_url?: string | null
          id?: string
          label?: string
          pdf_storage_path?: string | null
          sort_order?: number
          thumbnail_error?: string | null
          thumbnail_status?: string
          thumbnail_updated_at?: string | null
          thumbnail_url?: string | null
          tooltip?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "items_favicon_asset_id_fkey"
            columns: ["favicon_asset_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      keying_audits: {
        Row: {
          id: string
          ran_at: string
          ran_by: string | null
          report: NonNullable<Json>
          total_checked: number
          total_violations: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          ran_at?: string
          ran_by?: string | null
          report?: NonNullable<Json>
          total_checked?: number
          total_violations?: number
        }
        Update: {
          id?: string
          ran_at?: string
          ran_by?: string | null
          report?: NonNullable<Json>
          total_checked?: number
          total_violations?: number
        }
        Relationships: []
      }
      kpi_qualification_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          kpi_id: string
          next_status: string
          note: string | null
          previous_status: string | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          kpi_id: string
          next_status: string
          note?: string | null
          previous_status?: string | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          kpi_id?: string
          next_status?: string
          note?: string | null
          previous_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kpi_qualification_history_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
        ]
      }
      kpi_research_attempts: {
        Row: {
          country_code: string
          created_at: string
          error: string | null
          id: string
          kpi_code: string
          model: string | null
          ok: boolean
          pass: string
          period: string | null
          provider: string
          run_id: string | null
          source_url: string | null
          value: number | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          error?: string | null
          id?: string
          kpi_code: string
          model?: string | null
          ok?: boolean
          pass: string
          period?: string | null
          provider: string
          run_id?: string | null
          source_url?: string | null
          value?: number | null
        }
        Update: {
          country_code?: string
          created_at?: string
          error?: string | null
          id?: string
          kpi_code?: string
          model?: string | null
          ok?: boolean
          pass?: string
          period?: string | null
          provider?: string
          run_id?: string | null
          source_url?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "kpi_research_attempts_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "onboarding_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      kpi_seed_items: {
        Row: {
          attempt_count: number
          country_code: string
          created_at: string
          diagnostics: NonNullable<Json>
          id: string
          inference: Json | null
          kpi_code: string
          label: string
          last_error: string | null
          notes: string | null
          pass: string
          period: string | null
          run_id: string
          source_org: string | null
          source_url: string | null
          status: string
          updated_at: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          country_code: string
          created_at?: string
          diagnostics?: NonNullable<Json>
          id?: string
          inference?: Json | null
          kpi_code: string
          label: string
          last_error?: string | null
          notes?: string | null
          pass?: string
          period?: string | null
          run_id: string
          source_org?: string | null
          source_url?: string | null
          status?: string
          updated_at?: string
          value?: number | null
        }
        Update: {
          attempt_count?: number
          country_code?: string
          created_at?: string
          diagnostics?: NonNullable<Json>
          id?: string
          inference?: Json | null
          kpi_code?: string
          label?: string
          last_error?: string | null
          notes?: string | null
          pass?: string
          period?: string | null
          run_id?: string
          source_org?: string | null
          source_url?: string | null
          status?: string
          updated_at?: string
          value?: number | null
        }
        Relationships: []
      }
      kpi_setup_sessions: {
        Row: {
          country_code: string
          created_at: string
          created_by: string | null
          draft: NonNullable<Json>
          id: string
          ministry_id: string
          status: string
          step: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by?: string | null
          draft?: NonNullable<Json>
          id?: string
          ministry_id: string
          status?: string
          step?: number
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string | null
          draft?: NonNullable<Json>
          id?: string
          ministry_id?: string
          status?: string
          step?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpi_setup_sessions_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      kpi_snapshots: {
        Row: {
          captured_at: string
          created_by: string | null
          id: string
          kpi_id: string
          metadata: NonNullable<Json>
          period_label: string
          target: number | null
          value: number | null
          variance_pct: number | null
          window_kind: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          created_by?: string | null
          id?: string
          kpi_id: string
          metadata?: NonNullable<Json>
          period_label: string
          target?: number | null
          value?: number | null
          variance_pct?: number | null
          window_kind: string
        }
        Update: {
          captured_at?: string
          created_by?: string | null
          id?: string
          kpi_id?: string
          metadata?: NonNullable<Json>
          period_label?: string
          target?: number | null
          value?: number | null
          variance_pct?: number | null
          window_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpi_snapshots_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
        ]
      }
      kpis: {
        Row: {
          ai_rationale: string | null
          baseline: number | null
          baseline_period: string | null
          cadence: string
          classification: string
          country_code: string
          created_at: string
          critical_tolerance_pct: number
          direction: string
          evidence_url: string | null
          id: string
          inferred: boolean
          metric: string
          ministry_id: string | null
          owner_id: string | null
          peer_median: number | null
          plan_scenario_id: string | null
          qualification_notes: string | null
          review_note: string | null
          sector_code: string
          source: string
          source_kpi_code: string | null
          target: number
          target_basis: string | null
          target_period: string | null
          unit: string
          updated_at: string
          verification_status: string
          verified_at: string | null
          verified_by: string | null
          warning_tolerance_pct: number
        }
        ComputedFields: never
        Insert: {
          ai_rationale?: string | null
          baseline?: number | null
          baseline_period?: string | null
          cadence?: string
          classification?: string
          country_code: string
          created_at?: string
          critical_tolerance_pct?: number
          direction?: string
          evidence_url?: string | null
          id?: string
          inferred?: boolean
          metric: string
          ministry_id?: string | null
          owner_id?: string | null
          peer_median?: number | null
          plan_scenario_id?: string | null
          qualification_notes?: string | null
          review_note?: string | null
          sector_code: string
          source?: string
          source_kpi_code?: string | null
          target: number
          target_basis?: string | null
          target_period?: string | null
          unit: string
          updated_at?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          warning_tolerance_pct?: number
        }
        Update: {
          ai_rationale?: string | null
          baseline?: number | null
          baseline_period?: string | null
          cadence?: string
          classification?: string
          country_code?: string
          created_at?: string
          critical_tolerance_pct?: number
          direction?: string
          evidence_url?: string | null
          id?: string
          inferred?: boolean
          metric?: string
          ministry_id?: string | null
          owner_id?: string | null
          peer_median?: number | null
          plan_scenario_id?: string | null
          qualification_notes?: string | null
          review_note?: string | null
          sector_code?: string
          source?: string
          source_kpi_code?: string | null
          target?: number
          target_basis?: string | null
          target_period?: string | null
          unit?: string
          updated_at?: string
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          warning_tolerance_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "kpis_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kpis_plan_scenario_id_fkey"
            columns: ["plan_scenario_id"]
            isOneToOne: false
            referencedRelation: "scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      ledger_qa_actions: {
        Row: {
          action: string
          actor: string | null
          check_key: string
          country_code: string
          created_at: string
          detail: NonNullable<Json>
          finding_class: string
          id: string
          rows_after: number | null
          rows_before: number | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          check_key: string
          country_code: string
          created_at?: string
          detail?: NonNullable<Json>
          finding_class: string
          id?: string
          rows_after?: number | null
          rows_before?: number | null
        }
        Update: {
          action?: string
          actor?: string | null
          check_key?: string
          country_code?: string
          created_at?: string
          detail?: NonNullable<Json>
          finding_class?: string
          id?: string
          rows_after?: number | null
          rows_before?: number | null
        }
        Relationships: []
      }
      lever_drafts: {
        Row: {
          citations: NonNullable<Json>
          committed_at: string | null
          country_code: string
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          payload: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          committed_at?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          payload: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          citations?: NonNullable<Json>
          committed_at?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          payload?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      levers: {
        Row: {
          bounds: NonNullable<Json>
          citations: NonNullable<Json>
          country_code: string
          created_at: string
          draft_id: string | null
          id: string
          methodology_ref: string | null
          name: string
          rationale: string | null
          response_fn_ref: string
          sector_code: string
          slug: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bounds?: NonNullable<Json>
          citations?: NonNullable<Json>
          country_code: string
          created_at?: string
          draft_id?: string | null
          id?: string
          methodology_ref?: string | null
          name: string
          rationale?: string | null
          response_fn_ref?: string
          sector_code: string
          slug: string
          unit: string
          updated_at?: string
        }
        Update: {
          bounds?: NonNullable<Json>
          citations?: NonNullable<Json>
          country_code?: string
          created_at?: string
          draft_id?: string | null
          id?: string
          methodology_ref?: string | null
          name?: string
          rationale?: string | null
          response_fn_ref?: string
          sector_code?: string
          slug?: string
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "levers_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "levers_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "lever_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "levers_sector_code_fkey"
            columns: ["sector_code"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["code"]
          },
        ]
      }
      mandate_compacts: {
        Row: {
          citations: NonNullable<Json>
          country_code: string
          created_at: string
          election_cycle: string
          governing_party_id: string | null
          id: string
          manifesto_id: string | null
          owner_country_code: string | null
          pm_name: string | null
          signed_at: string | null
          signed_by: string | null
          status: string
          summary: string | null
          term_end: string | null
          term_start: string | null
          title: string | null
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          country_code: string
          created_at?: string
          election_cycle: string
          governing_party_id?: string | null
          id?: string
          manifesto_id?: string | null
          owner_country_code?: string | null
          pm_name?: string | null
          signed_at?: string | null
          signed_by?: string | null
          status?: string
          summary?: string | null
          term_end?: string | null
          term_start?: string | null
          title?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          citations?: NonNullable<Json>
          country_code?: string
          created_at?: string
          election_cycle?: string
          governing_party_id?: string | null
          id?: string
          manifesto_id?: string | null
          owner_country_code?: string | null
          pm_name?: string | null
          signed_at?: string | null
          signed_by?: string | null
          status?: string
          summary?: string | null
          term_end?: string | null
          term_start?: string | null
          title?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "mandate_compacts_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "mandate_compacts_governing_party_id_fkey"
            columns: ["governing_party_id"]
            isOneToOne: false
            referencedRelation: "country_parties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mandate_compacts_manifesto_id_fkey"
            columns: ["manifesto_id"]
            isOneToOne: false
            referencedRelation: "country_manifestos"
            referencedColumns: ["id"]
          },
        ]
      }
      mandates: {
        Row: {
          cadence: string
          country_code: string
          created_at: string
          id: string
          kpi_id: string | null
          package_id: string | null
          scenario_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cadence?: string
          country_code: string
          created_at?: string
          id?: string
          kpi_id?: string | null
          package_id?: string | null
          scenario_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          cadence?: string
          country_code?: string
          created_at?: string
          id?: string
          kpi_id?: string | null
          package_id?: string | null
          scenario_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mandates_kpi_id_fkey"
            columns: ["kpi_id"]
            isOneToOne: false
            referencedRelation: "kpis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mandates_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mandates_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          created_at: string
          filename: string
          id: string
          kind: string
          mime_type: string
          public_url: string
          size_bytes: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filename: string
          id?: string
          kind: string
          mime_type: string
          public_url: string
          size_bytes: number
          storage_path: string
        }
        Update: {
          created_at?: string
          filename?: string
          id?: string
          kind?: string
          mime_type?: string
          public_url?: string
          size_bytes?: number
          storage_path?: string
        }
        Relationships: []
      }
      memory_objects: {
        Row: {
          created_at: string
          created_by: string | null
          embedding: string | null
          id: string
          kind: string
          owner_country_code: string | null
          payload: NonNullable<Json>
          scope_key: string
          sector_code: string
          source_id: string | null
          title: string
          updated_at: string
          uploaded_by: string | null
          verified: boolean
          visibility: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          embedding?: string | null
          id?: string
          kind: string
          owner_country_code?: string | null
          payload?: NonNullable<Json>
          scope_key: string
          sector_code: string
          source_id?: string | null
          title: string
          updated_at?: string
          uploaded_by?: string | null
          verified?: boolean
          visibility?: string
          weight?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          embedding?: string | null
          id?: string
          kind?: string
          owner_country_code?: string | null
          payload?: NonNullable<Json>
          scope_key?: string
          sector_code?: string
          source_id?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          verified?: boolean
          visibility?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "memory_objects_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      minister_agenda_items: {
        Row: {
          country_code: string
          created_at: string
          created_by: string
          done_at: string | null
          due_on: string | null
          ends_at: string | null
          id: string
          kind: string
          ministry_id: string
          notes: string | null
          starts_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by: string
          done_at?: string | null
          due_on?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          ministry_id: string
          notes?: string | null
          starts_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string
          done_at?: string | null
          due_on?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          ministry_id?: string
          notes?: string | null
          starts_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "minister_agenda_items_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "minister_agenda_items_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      minister_aliases: {
        Row: {
          alias: string
          country_code: string
          created_at: string
          created_by: string
          id: string
          kind: string
          ministry_id: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          country_code: string
          created_at?: string
          created_by: string
          id?: string
          kind?: string
          ministry_id: string
        }
        Update: {
          alias?: string
          country_code?: string
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          ministry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "minister_aliases_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "minister_aliases_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      minister_backfill_country_runs: {
        Row: {
          attempted: number
          country_code: string
          created_at: string
          error: string | null
          failed: number
          finished_at: string | null
          id: string
          ministries: NonNullable<Json>
          resolved: number
          run_id: string
          skipped: number
          started_at: string | null
          status: string
          updated: number
        }
        ComputedFields: never
        Insert: {
          attempted?: number
          country_code: string
          created_at?: string
          error?: string | null
          failed?: number
          finished_at?: string | null
          id?: string
          ministries?: NonNullable<Json>
          resolved?: number
          run_id: string
          skipped?: number
          started_at?: string | null
          status?: string
          updated?: number
        }
        Update: {
          attempted?: number
          country_code?: string
          created_at?: string
          error?: string | null
          failed?: number
          finished_at?: string | null
          id?: string
          ministries?: NonNullable<Json>
          resolved?: number
          run_id?: string
          skipped?: number
          started_at?: string | null
          status?: string
          updated?: number
        }
        Relationships: [
          {
            foreignKeyName: "minister_backfill_country_runs_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "minister_backfill_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      minister_backfill_runs: {
        Row: {
          created_at: string
          error: string | null
          finished_at: string | null
          heartbeat_at: string | null
          id: string
          params: NonNullable<Json>
          requested_by: string | null
          started_at: string | null
          status: string
          totals: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          heartbeat_at?: string | null
          id?: string
          params?: NonNullable<Json>
          requested_by?: string | null
          started_at?: string | null
          status?: string
          totals?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          heartbeat_at?: string | null
          id?: string
          params?: NonNullable<Json>
          requested_by?: string | null
          started_at?: string | null
          status?: string
          totals?: NonNullable<Json>
        }
        Relationships: []
      }
      minister_plan_sections: {
        Row: {
          citations: NonNullable<Json>
          confidence: string
          content: NonNullable<Json>
          country_code: string
          created_at: string
          current_value: number | null
          direction: string
          id: string
          illustration_key: string
          kpi_id: string
          kpi_label: string
          kpi_unit: string | null
          minister_intention: string | null
          ministry_id: string
          plan_id: string
          proposed_target: number | null
          sort_order: number
          status: string
          target_value: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          confidence?: string
          content?: NonNullable<Json>
          country_code: string
          created_at?: string
          current_value?: number | null
          direction?: string
          id?: string
          illustration_key?: string
          kpi_id: string
          kpi_label: string
          kpi_unit?: string | null
          minister_intention?: string | null
          ministry_id: string
          plan_id: string
          proposed_target?: number | null
          sort_order?: number
          status?: string
          target_value?: number | null
          updated_at?: string
        }
        Update: {
          citations?: NonNullable<Json>
          confidence?: string
          content?: NonNullable<Json>
          country_code?: string
          created_at?: string
          current_value?: number | null
          direction?: string
          id?: string
          illustration_key?: string
          kpi_id?: string
          kpi_label?: string
          kpi_unit?: string | null
          minister_intention?: string | null
          ministry_id?: string
          plan_id?: string
          proposed_target?: number | null
          sort_order?: number
          status?: string
          target_value?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "minister_plan_sections_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "minister_plan_sections_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "minister_plan_sections_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "minister_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      minister_plans: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          country_code: string
          created_at: string
          created_by: string
          generation_status: string
          generation_step: string | null
          governing_message: string
          id: string
          kpi_id: string | null
          ministry_id: string
          ministry_slug: string
          status: string
          submitted_by: string | null
          summary: NonNullable<Json>
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          country_code: string
          created_at?: string
          created_by: string
          generation_status?: string
          generation_step?: string | null
          governing_message?: string
          id?: string
          kpi_id?: string | null
          ministry_id: string
          ministry_slug: string
          status?: string
          submitted_by?: string | null
          summary?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          country_code?: string
          created_at?: string
          created_by?: string
          generation_status?: string
          generation_step?: string | null
          governing_message?: string
          id?: string
          kpi_id?: string | null
          ministry_id?: string
          ministry_slug?: string
          status?: string
          submitted_by?: string | null
          summary?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "minister_plans_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "minister_plans_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      ministries: {
        Row: {
          country_code: string
          created_at: string
          id: string
          name: string
          portfolio_code: string | null
          secondary_portfolio_codes: string[]
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          id?: string
          name: string
          portfolio_code?: string | null
          secondary_portfolio_codes?: string[]
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          id?: string
          name?: string
          portfolio_code?: string | null
          secondary_portfolio_codes?: string[]
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ministries_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ministries_portfolio_code_fkey"
            columns: ["portfolio_code"]
            isOneToOne: false
            referencedRelation: "ministry_portfolios"
            referencedColumns: ["code"]
          },
        ]
      }
      ministry_asset_events: {
        Row: {
          actor_id: string
          asset_id: string
          country_code: string
          created_at: string
          detail: NonNullable<Json>
          event_type: string
          id: string
          ministry_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          asset_id: string
          country_code: string
          created_at?: string
          detail?: NonNullable<Json>
          event_type: string
          id?: string
          ministry_id: string
        }
        Update: {
          actor_id?: string
          asset_id?: string
          country_code?: string
          created_at?: string
          detail?: NonNullable<Json>
          event_type?: string
          id?: string
          ministry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ministry_asset_events_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "ministry_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ministry_asset_events_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ministry_asset_events_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      ministry_assets: {
        Row: {
          archived_at: string | null
          brain_source_id: string | null
          brain_status: string
          chamber_refs: string[]
          country_code: string
          created_at: string
          extracted_text: string | null
          file_name: string
          folder: string
          id: string
          kind: string
          mime_type: string
          ministry_id: string
          ministry_slug: string
          notes: string | null
          parent_asset_id: string | null
          preview_meta: Json | null
          sensitivity: string
          sha256: string
          size_bytes: number
          starred: boolean
          storage_path: string
          tags: string[]
          thumbnail_path: string | null
          title: string
          updated_at: string
          uploaded_by: string
          uploaded_by_name: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          brain_source_id?: string | null
          brain_status?: string
          chamber_refs?: string[]
          country_code: string
          created_at?: string
          extracted_text?: string | null
          file_name: string
          folder?: string
          id?: string
          kind?: string
          mime_type?: string
          ministry_id: string
          ministry_slug: string
          notes?: string | null
          parent_asset_id?: string | null
          preview_meta?: Json | null
          sensitivity?: string
          sha256: string
          size_bytes?: number
          starred?: boolean
          storage_path: string
          tags?: string[]
          thumbnail_path?: string | null
          title: string
          updated_at?: string
          uploaded_by: string
          uploaded_by_name?: string | null
          version?: number
        }
        Update: {
          archived_at?: string | null
          brain_source_id?: string | null
          brain_status?: string
          chamber_refs?: string[]
          country_code?: string
          created_at?: string
          extracted_text?: string | null
          file_name?: string
          folder?: string
          id?: string
          kind?: string
          mime_type?: string
          ministry_id?: string
          ministry_slug?: string
          notes?: string | null
          parent_asset_id?: string | null
          preview_meta?: Json | null
          sensitivity?: string
          sha256?: string
          size_bytes?: number
          starred?: boolean
          storage_path?: string
          tags?: string[]
          thumbnail_path?: string | null
          title?: string
          updated_at?: string
          uploaded_by?: string
          uploaded_by_name?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ministry_assets_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ministry_assets_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ministry_assets_parent_asset_id_fkey"
            columns: ["parent_asset_id"]
            isOneToOne: false
            referencedRelation: "ministry_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      ministry_assignments: {
        Row: {
          country_code: string
          created_at: string
          created_by: string | null
          id: string
          ministry_id: string
          title_override: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by?: string | null
          id?: string
          ministry_id: string
          title_override?: string | null
          user_id: string
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          ministry_id?: string
          title_override?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ministry_assignments_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ministry_assignments_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      ministry_deep_dive_items: {
        Row: {
          citations: NonNullable<Json>
          confidence: string | null
          country_code: string
          created_at: string
          diagnostics: NonNullable<Json>
          error: string | null
          id: string
          mandate: string | null
          minister: string | null
          minister_profile: NonNullable<Json>
          ministry_name: string
          ministry_slug: string
          programmes: NonNullable<Json>
          run_id: string
          source_tier: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          confidence?: string | null
          country_code: string
          created_at?: string
          diagnostics?: NonNullable<Json>
          error?: string | null
          id?: string
          mandate?: string | null
          minister?: string | null
          minister_profile?: NonNullable<Json>
          ministry_name: string
          ministry_slug: string
          programmes?: NonNullable<Json>
          run_id: string
          source_tier?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          citations?: NonNullable<Json>
          confidence?: string | null
          country_code?: string
          created_at?: string
          diagnostics?: NonNullable<Json>
          error?: string | null
          id?: string
          mandate?: string | null
          minister?: string | null
          minister_profile?: NonNullable<Json>
          ministry_name?: string
          ministry_slug?: string
          programmes?: NonNullable<Json>
          run_id?: string
          source_tier?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      ministry_portfolios: {
        Row: {
          code: string
          created_at: string
          decision_classes: NonNullable<Json>
          default_sector_codes: string[]
          description: string
          first_wave: boolean
          kind: string
          label: string
          matrix_axes: NonNullable<Json>
          name_pattern: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          decision_classes?: NonNullable<Json>
          default_sector_codes?: string[]
          description?: string
          first_wave?: boolean
          kind?: string
          label: string
          matrix_axes?: NonNullable<Json>
          name_pattern?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          decision_classes?: NonNullable<Json>
          default_sector_codes?: string[]
          description?: string
          first_wave?: boolean
          kind?: string
          label?: string
          matrix_axes?: NonNullable<Json>
          name_pattern?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      ministry_profiles: {
        Row: {
          citations: NonNullable<Json>
          country_code: string
          created_at: string
          id: string
          mandate: string | null
          minister: string | null
          minister_profile: NonNullable<Json>
          ministry_slug: string
          owner_country_code: string | null
          programmes: NonNullable<Json>
          source_ids: string[]
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          country_code: string
          created_at?: string
          id?: string
          mandate?: string | null
          minister?: string | null
          minister_profile?: NonNullable<Json>
          ministry_slug: string
          owner_country_code?: string | null
          programmes?: NonNullable<Json>
          source_ids?: string[]
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          citations?: NonNullable<Json>
          country_code?: string
          created_at?: string
          id?: string
          mandate?: string | null
          minister?: string | null
          minister_profile?: NonNullable<Json>
          ministry_slug?: string
          owner_country_code?: string | null
          programmes?: NonNullable<Json>
          source_ids?: string[]
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "ministry_profiles_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      ministry_sectors: {
        Row: {
          created_at: string
          ministry_id: string
          sector_code: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ministry_id: string
          sector_code: string
          weight?: number
        }
        Update: {
          created_at?: string
          ministry_id?: string
          sector_code?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "ministry_sectors_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ministry_sectors_sector_code_fkey"
            columns: ["sector_code"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["code"]
          },
        ]
      }
      narrative_entity_watchlist: {
        Row: {
          active: boolean
          country_code: string
          created_at: string
          created_by: string | null
          entity_name: string
          entity_role: string | null
          id: string
          last_feed_built_at: string | null
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          country_code: string
          created_at?: string
          created_by?: string | null
          entity_name: string
          entity_role?: string | null
          id?: string
          last_feed_built_at?: string | null
          source?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          country_code?: string
          created_at?: string
          created_by?: string | null
          entity_name?: string
          entity_role?: string | null
          id?: string
          last_feed_built_at?: string | null
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      narrative_feed_items: {
        Row: {
          country_code: string
          error: string | null
          feed_id: string
          fetched_at: string
          guid_hash: string
          id: string
          published_at: string | null
          raw_excerpt: string | null
          signal_id: string | null
          state: string
          title: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          error?: string | null
          feed_id: string
          fetched_at?: string
          guid_hash: string
          id?: string
          published_at?: string | null
          raw_excerpt?: string | null
          signal_id?: string | null
          state?: string
          title?: string | null
          url?: string | null
        }
        Update: {
          country_code?: string
          error?: string | null
          feed_id?: string
          fetched_at?: string
          guid_hash?: string
          id?: string
          published_at?: string | null
          raw_excerpt?: string | null
          signal_id?: string | null
          state?: string
          title?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "narrative_feed_items_feed_id_fkey"
            columns: ["feed_id"]
            isOneToOne: false
            referencedRelation: "narrative_feeds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "narrative_feed_items_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: false
            referencedRelation: "intake_items"
            referencedColumns: ["id"]
          },
        ]
      }
      narrative_feeds: {
        Row: {
          active: boolean
          admin_weight: number
          consecutive_failures: number
          country_code: string
          created_at: string
          discovered_at: string | null
          endpoint: string
          etag: string | null
          id: string
          is_query: boolean
          is_seed: boolean
          kind: string
          label: string | null
          language: string | null
          last_error: string | null
          last_hash: string | null
          last_polled_at: string | null
          last_revive_at: string | null
          last_status: string | null
          ministry_hint: string | null
          owner_country_code: string | null
          query_template: string | null
          reach_tier: number | null
          scope: string
          sector_hint: string | null
          tier_hint: string | null
          updated_at: string
          uploaded_by: string | null
          visibility: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          admin_weight?: number
          consecutive_failures?: number
          country_code: string
          created_at?: string
          discovered_at?: string | null
          endpoint: string
          etag?: string | null
          id?: string
          is_query?: boolean
          is_seed?: boolean
          kind: string
          label?: string | null
          language?: string | null
          last_error?: string | null
          last_hash?: string | null
          last_polled_at?: string | null
          last_revive_at?: string | null
          last_status?: string | null
          ministry_hint?: string | null
          owner_country_code?: string | null
          query_template?: string | null
          reach_tier?: number | null
          scope: string
          sector_hint?: string | null
          tier_hint?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
          weight?: number
        }
        Update: {
          active?: boolean
          admin_weight?: number
          consecutive_failures?: number
          country_code?: string
          created_at?: string
          discovered_at?: string | null
          endpoint?: string
          etag?: string | null
          id?: string
          is_query?: boolean
          is_seed?: boolean
          kind?: string
          label?: string | null
          language?: string | null
          last_error?: string | null
          last_hash?: string | null
          last_polled_at?: string | null
          last_revive_at?: string | null
          last_status?: string | null
          ministry_hint?: string | null
          owner_country_code?: string | null
          query_template?: string | null
          reach_tier?: number | null
          scope?: string
          sector_hint?: string | null
          tier_hint?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
          weight?: number
        }
        Relationships: []
      }
      narrative_harvest_runs: {
        Row: {
          countries_run: string[]
          coverage: NonNullable<Json>
          errors: NonNullable<Json>
          feeds_polled: number
          finished_at: string | null
          id: string
          items_fetched: number
          items_new: number
          items_promoted: number
          p1_guarantee: Json | null
          started_at: string
          triggered_by: string
          window_key: string | null
        }
        ComputedFields: never
        Insert: {
          countries_run?: string[]
          coverage?: NonNullable<Json>
          errors?: NonNullable<Json>
          feeds_polled?: number
          finished_at?: string | null
          id?: string
          items_fetched?: number
          items_new?: number
          items_promoted?: number
          p1_guarantee?: Json | null
          started_at?: string
          triggered_by?: string
          window_key?: string | null
        }
        Update: {
          countries_run?: string[]
          coverage?: NonNullable<Json>
          errors?: NonNullable<Json>
          feeds_polled?: number
          finished_at?: string | null
          id?: string
          items_fetched?: number
          items_new?: number
          items_promoted?: number
          p1_guarantee?: Json | null
          started_at?: string
          triggered_by?: string
          window_key?: string | null
        }
        Relationships: []
      }
      narrative_lineage: {
        Row: {
          artifact_id: string
          artifact_type: string
          created_at: string
          created_by: string | null
          id: string
          scope_key: string
          sector_code: string | null
          signal_id: string | null
        }
        ComputedFields: never
        Insert: {
          artifact_id: string
          artifact_type: string
          created_at?: string
          created_by?: string | null
          id?: string
          scope_key: string
          sector_code?: string | null
          signal_id?: string | null
        }
        Update: {
          artifact_id?: string
          artifact_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          scope_key?: string
          sector_code?: string | null
          signal_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "narrative_lineage_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: false
            referencedRelation: "intake_items"
            referencedColumns: ["id"]
          },
        ]
      }
      narrative_media_countries: {
        Row: {
          active: boolean
          code: string
          created_at: string
          is_regional: boolean
          name: string
          region: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          is_regional?: boolean
          name: string
          region?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          is_regional?: boolean
          name?: string
          region?: string
        }
        Relationships: []
      }
      narrative_outlets: {
        Row: {
          active: boolean
          created_at: string
          credibility: number
          domain: string
          feed_status: string | null
          feed_url: string | null
          focus: string[]
          id: string
          last_synced_at: string | null
          name: string
          notes: string | null
          scope: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          credibility?: number
          domain: string
          feed_status?: string | null
          feed_url?: string | null
          focus?: string[]
          id?: string
          last_synced_at?: string | null
          name: string
          notes?: string | null
          scope?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          credibility?: number
          domain?: string
          feed_status?: string | null
          feed_url?: string | null
          focus?: string[]
          id?: string
          last_synced_at?: string | null
          name?: string
          notes?: string | null
          scope?: string
          updated_at?: string
        }
        Relationships: []
      }
      narrative_retention_runs: {
        Row: {
          id: string
          ran_at: string
          removed: number
          scope_key: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ran_at?: string
          removed?: number
          scope_key: string
        }
        Update: {
          id?: string
          ran_at?: string
          removed?: number
          scope_key?: string
        }
        Relationships: []
      }
      narrative_scan_locks: {
        Row: {
          expires_at: string
          holder: string
          name: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          holder: string
          name: string
        }
        Update: {
          expires_at?: string
          holder?: string
          name?: string
        }
        Relationships: []
      }
      narrative_source_stats: {
        Row: {
          accuracy: number
          computed_at: string
          country_code: string
          feed_id: string
          first_rate: number
          health: string
          hit_rate: number
          influence_rate: number
          items_30d: number
          last_item_at: string | null
          per_day: number
          reach_tier: number
          relevance_rate: number
          strength: number
          tier: number
        }
        ComputedFields: never
        Insert: {
          accuracy?: number
          computed_at?: string
          country_code: string
          feed_id: string
          first_rate?: number
          health?: string
          hit_rate?: number
          influence_rate?: number
          items_30d?: number
          last_item_at?: string | null
          per_day?: number
          reach_tier?: number
          relevance_rate?: number
          strength?: number
          tier?: number
        }
        Update: {
          accuracy?: number
          computed_at?: string
          country_code?: string
          feed_id?: string
          first_rate?: number
          health?: string
          hit_rate?: number
          influence_rate?: number
          items_30d?: number
          last_item_at?: string | null
          per_day?: number
          reach_tier?: number
          relevance_rate?: number
          strength?: number
          tier?: number
        }
        Relationships: [
          {
            foreignKeyName: "narrative_source_stats_feed_id_fkey"
            columns: ["feed_id"]
            isOneToOne: true
            referencedRelation: "narrative_feeds"
            referencedColumns: ["id"]
          },
        ]
      }
      office_chief_turns: {
        Row: {
          body: string
          country_code: string
          created_at: string
          directive_id: string | null
          id: string
          input_mode: string
          kind: string
          links: NonNullable<Json>
          ministry_id: string
          sources: NonNullable<Json>
          speaker: string
          spoken_text: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          country_code: string
          created_at?: string
          directive_id?: string | null
          id?: string
          input_mode?: string
          kind?: string
          links?: NonNullable<Json>
          ministry_id: string
          sources?: NonNullable<Json>
          speaker: string
          spoken_text?: string | null
          user_id: string
        }
        Update: {
          body?: string
          country_code?: string
          created_at?: string
          directive_id?: string | null
          id?: string
          input_mode?: string
          kind?: string
          links?: NonNullable<Json>
          ministry_id?: string
          sources?: NonNullable<Json>
          speaker?: string
          spoken_text?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_chief_turns_directive_id_fkey"
            columns: ["directive_id"]
            isOneToOne: false
            referencedRelation: "office_directives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_chief_turns_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      office_directive_events: {
        Row: {
          actor_id: string | null
          country_code: string
          created_at: string
          detail: NonNullable<Json>
          directive_id: string
          event_type: string
          id: string
          ministry_id: string
          task_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          country_code: string
          created_at?: string
          detail?: NonNullable<Json>
          directive_id: string
          event_type: string
          id?: string
          ministry_id: string
          task_id?: string | null
        }
        Update: {
          actor_id?: string | null
          country_code?: string
          created_at?: string
          detail?: NonNullable<Json>
          directive_id?: string
          event_type?: string
          id?: string
          ministry_id?: string
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "office_directive_events_directive_id_fkey"
            columns: ["directive_id"]
            isOneToOne: false
            referencedRelation: "office_directives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_directive_events_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_directive_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "office_directive_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      office_directive_outputs: {
        Row: {
          asset_id: string | null
          citations: NonNullable<Json>
          content_markdown: string | null
          country_code: string
          created_at: string
          directive_id: string
          id: string
          ministry_id: string
          missing_data: NonNullable<Json>
          output_type: string
          payload: NonNullable<Json>
          qc_notes: NonNullable<Json>
          qc_status: string
          task_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          citations?: NonNullable<Json>
          content_markdown?: string | null
          country_code: string
          created_at?: string
          directive_id: string
          id?: string
          ministry_id: string
          missing_data?: NonNullable<Json>
          output_type: string
          payload?: NonNullable<Json>
          qc_notes?: NonNullable<Json>
          qc_status?: string
          task_id: string
          title: string
        }
        Update: {
          asset_id?: string | null
          citations?: NonNullable<Json>
          content_markdown?: string | null
          country_code?: string
          created_at?: string
          directive_id?: string
          id?: string
          ministry_id?: string
          missing_data?: NonNullable<Json>
          output_type?: string
          payload?: NonNullable<Json>
          qc_notes?: NonNullable<Json>
          qc_status?: string
          task_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_directive_outputs_directive_id_fkey"
            columns: ["directive_id"]
            isOneToOne: false
            referencedRelation: "office_directives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_directive_outputs_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_directive_outputs_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "office_directive_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      office_directive_plans: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          context_summary: NonNullable<Json>
          country_code: string
          created_at: string
          directive_id: string
          id: string
          ministry_id: string
          planner_model: string | null
          status: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          context_summary?: NonNullable<Json>
          country_code: string
          created_at?: string
          directive_id: string
          id?: string
          ministry_id: string
          planner_model?: string | null
          status?: string
          updated_at?: string
          version?: number
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          context_summary?: NonNullable<Json>
          country_code?: string
          created_at?: string
          directive_id?: string
          id?: string
          ministry_id?: string
          planner_model?: string | null
          status?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "office_directive_plans_directive_id_fkey"
            columns: ["directive_id"]
            isOneToOne: false
            referencedRelation: "office_directives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_directive_plans_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      office_directive_tasks: {
        Row: {
          answer: string | null
          answered_at: string | null
          asked_at: string | null
          attempts: number
          country_code: string
          created_at: string
          depends_on: string[]
          description: string
          directive_id: string
          expected_output: string
          failure_reason: string | null
          finished_at: string | null
          first_started_at: string | null
          id: string
          inputs: NonNullable<Json>
          ministry_id: string
          plan_id: string
          position: number
          question: string | null
          question_reason: string | null
          question_unanswered: boolean
          stage: string
          started_at: string | null
          status: string
          task_key: string
          title: string
          tool: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answered_at?: string | null
          asked_at?: string | null
          attempts?: number
          country_code: string
          created_at?: string
          depends_on?: string[]
          description?: string
          directive_id: string
          expected_output: string
          failure_reason?: string | null
          finished_at?: string | null
          first_started_at?: string | null
          id?: string
          inputs?: NonNullable<Json>
          ministry_id: string
          plan_id: string
          position: number
          question?: string | null
          question_reason?: string | null
          question_unanswered?: boolean
          stage: string
          started_at?: string | null
          status?: string
          task_key: string
          title: string
          tool: string
          updated_at?: string
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          asked_at?: string | null
          attempts?: number
          country_code?: string
          created_at?: string
          depends_on?: string[]
          description?: string
          directive_id?: string
          expected_output?: string
          failure_reason?: string | null
          finished_at?: string | null
          first_started_at?: string | null
          id?: string
          inputs?: NonNullable<Json>
          ministry_id?: string
          plan_id?: string
          position?: number
          question?: string | null
          question_reason?: string | null
          question_unanswered?: boolean
          stage?: string
          started_at?: string | null
          status?: string
          task_key?: string
          title?: string
          tool?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_directive_tasks_directive_id_fkey"
            columns: ["directive_id"]
            isOneToOne: false
            referencedRelation: "office_directives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_directive_tasks_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "office_directive_tasks_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "office_directive_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      office_directives: {
        Row: {
          audio_path: string | null
          clarification_answer: string | null
          clarifying_question: string | null
          country_code: string
          created_at: string
          created_by: string
          directive_text: string
          error_message: string | null
          id: string
          input_mode: string
          ministry_id: string
          opened_at: string
          run_started_at: string | null
          status: string
          summary: string | null
          transcript: string | null
          updated_at: string
          user_role: string
        }
        ComputedFields: never
        Insert: {
          audio_path?: string | null
          clarification_answer?: string | null
          clarifying_question?: string | null
          country_code: string
          created_at?: string
          created_by: string
          directive_text: string
          error_message?: string | null
          id?: string
          input_mode?: string
          ministry_id: string
          opened_at?: string
          run_started_at?: string | null
          status?: string
          summary?: string | null
          transcript?: string | null
          updated_at?: string
          user_role?: string
        }
        Update: {
          audio_path?: string | null
          clarification_answer?: string | null
          clarifying_question?: string | null
          country_code?: string
          created_at?: string
          created_by?: string
          directive_text?: string
          error_message?: string | null
          id?: string
          input_mode?: string
          ministry_id?: string
          opened_at?: string
          run_started_at?: string | null
          status?: string
          summary?: string | null
          transcript?: string | null
          updated_at?: string
          user_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_directives_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      office_task_events: {
        Row: {
          actor_id: string | null
          country_code: string
          created_at: string
          detail: NonNullable<Json>
          event_type: string
          id: string
          ministry_id: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          country_code: string
          created_at?: string
          detail?: NonNullable<Json>
          event_type: string
          id?: string
          ministry_id: string
          task_id: string
        }
        Update: {
          actor_id?: string | null
          country_code?: string
          created_at?: string
          detail?: NonNullable<Json>
          event_type?: string
          id?: string
          ministry_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_task_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "office_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      office_tasks: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          chamber: string
          country_code: string
          created_at: string
          created_by: string
          id: string
          kind: string
          ministry_id: string
          output_ref: string | null
          plan_summary: string | null
          request_text: string
          requires_approval: boolean
          result_payload: NonNullable<Json>
          result_summary: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          chamber: string
          country_code: string
          created_at?: string
          created_by: string
          id?: string
          kind: string
          ministry_id: string
          output_ref?: string | null
          plan_summary?: string | null
          request_text: string
          requires_approval?: boolean
          result_payload?: NonNullable<Json>
          result_summary?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          chamber?: string
          country_code?: string
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          ministry_id?: string
          output_ref?: string | null
          plan_summary?: string | null
          request_text?: string
          requires_approval?: boolean
          result_payload?: NonNullable<Json>
          result_summary?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "office_tasks_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "office_tasks_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_citations: {
        Row: {
          created_at: string
          domain: string | null
          domain_tier: string | null
          draft_id: string
          id: string
          owner_country_code: string | null
          promoted_domain: boolean
          published_at: string | null
          quote: string | null
          title: string | null
          uploaded_by: string | null
          url: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain?: string | null
          domain_tier?: string | null
          draft_id: string
          id?: string
          owner_country_code?: string | null
          promoted_domain?: boolean
          published_at?: string | null
          quote?: string | null
          title?: string | null
          uploaded_by?: string | null
          url: string
          visibility?: string
        }
        Update: {
          created_at?: string
          domain?: string | null
          domain_tier?: string | null
          draft_id?: string
          id?: string
          owner_country_code?: string | null
          promoted_domain?: boolean
          published_at?: string | null
          quote?: string | null
          title?: string | null
          uploaded_by?: string | null
          url?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_citations_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "onboarding_drafts"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_drafts: {
        Row: {
          committed_at: string | null
          confidence: string
          country_code: string
          created_at: string
          edited_payload: Json | null
          id: string
          needs_review: boolean
          payload: NonNullable<Json>
          run_id: string
          stage: string
          summary_highlights: NonNullable<Json>
          summary_md: string | null
          target_table: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          committed_at?: string | null
          confidence?: string
          country_code: string
          created_at?: string
          edited_payload?: Json | null
          id?: string
          needs_review?: boolean
          payload: NonNullable<Json>
          run_id: string
          stage: string
          summary_highlights?: NonNullable<Json>
          summary_md?: string | null
          target_table: string
          updated_at?: string
        }
        Update: {
          committed_at?: string | null
          confidence?: string
          country_code?: string
          created_at?: string
          edited_payload?: Json | null
          id?: string
          needs_review?: boolean
          payload?: NonNullable<Json>
          run_id?: string
          stage?: string
          summary_highlights?: NonNullable<Json>
          summary_md?: string | null
          target_table?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_drafts_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "onboarding_drafts_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "onboarding_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_pipeline_runs: {
        Row: {
          country_code: string
          current_stage: string | null
          error: string | null
          finished_at: string | null
          id: string
          mode: string
          plan: NonNullable<Json>
          results: NonNullable<Json>
          started_at: string
          started_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          current_stage?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          mode: string
          plan?: NonNullable<Json>
          results?: NonNullable<Json>
          started_at?: string
          started_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          current_stage?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          mode?: string
          plan?: NonNullable<Json>
          results?: NonNullable<Json>
          started_at?: string
          started_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_pipeline_runs_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      onboarding_runs: {
        Row: {
          cost_cents: number
          country_code: string
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          model_stack: NonNullable<Json>
          plan: Json | null
          stage: string
          started_at: string
          started_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cost_cents?: number
          country_code: string
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          model_stack?: NonNullable<Json>
          plan?: Json | null
          stage: string
          started_at?: string
          started_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          cost_cents?: number
          country_code?: string
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          model_stack?: NonNullable<Json>
          plan?: Json | null
          stage?: string
          started_at?: string
          started_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_runs_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      onboarding_summaries: {
        Row: {
          country_code: string
          generated_at: string
          highlights: NonNullable<Json>
          model: string | null
          source_run_id: string | null
          stage: string
          summary_md: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          generated_at?: string
          highlights?: NonNullable<Json>
          model?: string | null
          source_run_id?: string | null
          stage: string
          summary_md?: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          generated_at?: string
          highlights?: NonNullable<Json>
          model?: string | null
          source_run_id?: string | null
          stage?: string
          summary_md?: string
          updated_at?: string
        }
        Relationships: []
      }
      op_ed_events: {
        Row: {
          created_at: string
          event: string
          id: string
          referrer: string | null
          slug: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          visitor_key: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          id?: string
          referrer?: string | null
          slug: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_key?: string | null
        }
        Update: {
          created_at?: string
          event?: string
          id?: string
          referrer?: string | null
          slug?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          visitor_key?: string | null
        }
        Relationships: []
      }
      op_ed_requests: {
        Row: {
          chamber: string
          created_at: string
          email: string
          id: string
          name: string
          organisation: string
          referrer: string | null
          role: string
          slug: string
          status: string
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          chamber: string
          created_at?: string
          email: string
          id?: string
          name: string
          organisation: string
          referrer?: string | null
          role: string
          slug: string
          status?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          chamber?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          organisation?: string
          referrer?: string | null
          role?: string
          slug?: string
          status?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      opposition_items: {
        Row: {
          amplification: NonNullable<Json>
          citations: NonNullable<Json>
          confidence_grade: string | null
          country_code: string
          created_at: string
          id: string
          kind: string
          mime_type: string | null
          motivation_summary: string | null
          origin_summary: string | null
          owner_country_code: string | null
          raw_text: string | null
          sentiment: number | null
          severity: number | null
          source_url: string | null
          status: string
          status_error: string | null
          storage_path: string | null
          submitted_by: string | null
          submitted_channel: string | null
          submitter_context: string | null
          themes: NonNullable<Json>
          title: string | null
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          amplification?: NonNullable<Json>
          citations?: NonNullable<Json>
          confidence_grade?: string | null
          country_code: string
          created_at?: string
          id?: string
          kind: string
          mime_type?: string | null
          motivation_summary?: string | null
          origin_summary?: string | null
          owner_country_code?: string | null
          raw_text?: string | null
          sentiment?: number | null
          severity?: number | null
          source_url?: string | null
          status?: string
          status_error?: string | null
          storage_path?: string | null
          submitted_by?: string | null
          submitted_channel?: string | null
          submitter_context?: string | null
          themes?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          amplification?: NonNullable<Json>
          citations?: NonNullable<Json>
          confidence_grade?: string | null
          country_code?: string
          created_at?: string
          id?: string
          kind?: string
          mime_type?: string | null
          motivation_summary?: string | null
          origin_summary?: string | null
          owner_country_code?: string | null
          raw_text?: string | null
          sentiment?: number | null
          severity?: number | null
          source_url?: string | null
          status?: string
          status_error?: string | null
          storage_path?: string | null
          submitted_by?: string | null
          submitted_channel?: string | null
          submitter_context?: string | null
          themes?: NonNullable<Json>
          title?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: []
      }
      opposition_response_plans: {
        Row: {
          audience_segments: NonNullable<Json>
          channel_plan: NonNullable<Json>
          citations: NonNullable<Json>
          confidence_grade: string | null
          country_code: string
          created_at: string
          id: string
          item_id: string
          key_messages: NonNullable<Json>
          linked_artifact_ids: string[]
          objective: string | null
          posture: string | null
          risks: NonNullable<Json>
          sequenced_actions: NonNullable<Json>
          success_metrics: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_segments?: NonNullable<Json>
          channel_plan?: NonNullable<Json>
          citations?: NonNullable<Json>
          confidence_grade?: string | null
          country_code: string
          created_at?: string
          id?: string
          item_id: string
          key_messages?: NonNullable<Json>
          linked_artifact_ids?: string[]
          objective?: string | null
          posture?: string | null
          risks?: NonNullable<Json>
          sequenced_actions?: NonNullable<Json>
          success_metrics?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          audience_segments?: NonNullable<Json>
          channel_plan?: NonNullable<Json>
          citations?: NonNullable<Json>
          confidence_grade?: string | null
          country_code?: string
          created_at?: string
          id?: string
          item_id?: string
          key_messages?: NonNullable<Json>
          linked_artifact_ids?: string[]
          objective?: string | null
          posture?: string | null
          risks?: NonNullable<Json>
          sequenced_actions?: NonNullable<Json>
          success_metrics?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "opposition_response_plans_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: true
            referencedRelation: "opposition_items"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          country_code: string
          created_at: string
          created_by: string | null
          enabling_actions: NonNullable<Json>
          gates: NonNullable<Json>
          id: string
          name: string
          sector_code: string
          status: string
          summary: string | null
          target_gap_pct: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by?: string | null
          enabling_actions?: NonNullable<Json>
          gates?: NonNullable<Json>
          id?: string
          name: string
          sector_code: string
          status?: string
          summary?: string | null
          target_gap_pct?: number | null
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string | null
          enabling_actions?: NonNullable<Json>
          gates?: NonNullable<Json>
          id?: string
          name?: string
          sector_code?: string
          status?: string
          summary?: string | null
          target_gap_pct?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      partner_api_keys: {
        Row: {
          allowed_origins: string[]
          countries: string[]
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          key_hash: string
          key_hint: string
          label: string
          last_used_at: string | null
          partner: string
          request_count: number
          revoked_at: string | null
          scopes: string[]
        }
        ComputedFields: never
        Insert: {
          allowed_origins?: string[]
          countries?: string[]
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          key_hash: string
          key_hint: string
          label: string
          last_used_at?: string | null
          partner: string
          request_count?: number
          revoked_at?: string | null
          scopes?: string[]
        }
        Update: {
          allowed_origins?: string[]
          countries?: string[]
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          key_hash?: string
          key_hint?: string
          label?: string
          last_used_at?: string | null
          partner?: string
          request_count?: number
          revoked_at?: string | null
          scopes?: string[]
        }
        Relationships: []
      }
      party_backfill_country_runs: {
        Row: {
          attempted: number
          country_code: string
          created_at: string
          details: NonNullable<Json>
          error: string | null
          finished_at: string | null
          id: string
          manifesto_ingested: boolean
          parties_upserted: number
          ruling_flagged: boolean
          run_id: string
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempted?: number
          country_code: string
          created_at?: string
          details?: NonNullable<Json>
          error?: string | null
          finished_at?: string | null
          id?: string
          manifesto_ingested?: boolean
          parties_upserted?: number
          ruling_flagged?: boolean
          run_id: string
          started_at?: string | null
          status?: string
        }
        Update: {
          attempted?: number
          country_code?: string
          created_at?: string
          details?: NonNullable<Json>
          error?: string | null
          finished_at?: string | null
          id?: string
          manifesto_ingested?: boolean
          parties_upserted?: number
          ruling_flagged?: boolean
          run_id?: string
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "party_backfill_country_runs_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "party_backfill_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      party_backfill_runs: {
        Row: {
          created_at: string
          error: string | null
          finished_at: string | null
          heartbeat_at: string | null
          id: string
          params: NonNullable<Json>
          requested_by: string | null
          started_at: string | null
          status: string
          totals: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          heartbeat_at?: string | null
          id?: string
          params?: NonNullable<Json>
          requested_by?: string | null
          started_at?: string | null
          status?: string
          totals?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          error?: string | null
          finished_at?: string | null
          heartbeat_at?: string | null
          id?: string
          params?: NonNullable<Json>
          requested_by?: string | null
          started_at?: string | null
          status?: string
          totals?: NonNullable<Json>
        }
        Relationships: []
      }
      peer_analysis_runs: {
        Row: {
          last_finished_at: string | null
          last_started_at: string | null
          last_summary: NonNullable<Json>
          lease_until: string | null
          name: string
          pause_reason: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          last_finished_at?: string | null
          last_started_at?: string | null
          last_summary?: NonNullable<Json>
          lease_until?: string | null
          name: string
          pause_reason?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          last_finished_at?: string | null
          last_started_at?: string | null
          last_summary?: NonNullable<Json>
          lease_until?: string | null
          name?: string
          pause_reason?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      peer_benchmarks: {
        Row: {
          computed_at: string
          country_code: string
          direction: string | null
          favourable: boolean | null
          gap: number | null
          id: string
          input_hash: string
          kpi_code: string
          label: string | null
          mad: number | null
          meaningful: boolean
          median: number | null
          n: number
          peer_max: number | null
          peer_min: number | null
          peer_values: NonNullable<Json>
          percentile: number | null
          period_span: string | null
          rank: number | null
          ref_year: number | null
          unit: string | null
          value: number | null
          z: number | null
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          country_code: string
          direction?: string | null
          favourable?: boolean | null
          gap?: number | null
          id?: string
          input_hash: string
          kpi_code: string
          label?: string | null
          mad?: number | null
          meaningful?: boolean
          median?: number | null
          n?: number
          peer_max?: number | null
          peer_min?: number | null
          peer_values?: NonNullable<Json>
          percentile?: number | null
          period_span?: string | null
          rank?: number | null
          ref_year?: number | null
          unit?: string | null
          value?: number | null
          z?: number | null
        }
        Update: {
          computed_at?: string
          country_code?: string
          direction?: string | null
          favourable?: boolean | null
          gap?: number | null
          id?: string
          input_hash?: string
          kpi_code?: string
          label?: string | null
          mad?: number | null
          meaningful?: boolean
          median?: number | null
          n?: number
          peer_max?: number | null
          peer_min?: number | null
          peer_values?: NonNullable<Json>
          percentile?: number | null
          period_span?: string | null
          rank?: number | null
          ref_year?: number | null
          unit?: string | null
          value?: number | null
          z?: number | null
        }
        Relationships: []
      }
      peer_gap_explanations: {
        Row: {
          citations: NonNullable<Json>
          country_code: string
          created_at: string
          drivers: NonNullable<Json>
          id: string
          input_hash: string
          kpi_code: string
          model: string | null
          unknowns: string | null
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          country_code: string
          created_at?: string
          drivers?: NonNullable<Json>
          id?: string
          input_hash: string
          kpi_code: string
          model?: string | null
          unknowns?: string | null
        }
        Update: {
          citations?: NonNullable<Json>
          country_code?: string
          created_at?: string
          drivers?: NonNullable<Json>
          id?: string
          input_hash?: string
          kpi_code?: string
          model?: string | null
          unknowns?: string | null
        }
        Relationships: []
      }
      peer_kpi_normalized: {
        Row: {
          country_code: string
          excluded_reason: string | null
          id: string
          is_projection: boolean
          kpi_code: string
          outlier_flag: boolean
          raw_period: string | null
          raw_unit: string | null
          raw_value: number | null
          ref_year: number | null
          source_kpi_id: string | null
          unit_std: string | null
          updated_at: string
          value_std: number | null
        }
        ComputedFields: never
        Insert: {
          country_code: string
          excluded_reason?: string | null
          id?: string
          is_projection?: boolean
          kpi_code: string
          outlier_flag?: boolean
          raw_period?: string | null
          raw_unit?: string | null
          raw_value?: number | null
          ref_year?: number | null
          source_kpi_id?: string | null
          unit_std?: string | null
          updated_at?: string
          value_std?: number | null
        }
        Update: {
          country_code?: string
          excluded_reason?: string | null
          id?: string
          is_projection?: boolean
          kpi_code?: string
          outlier_flag?: boolean
          raw_period?: string | null
          raw_unit?: string | null
          raw_value?: number | null
          ref_year?: number | null
          source_kpi_id?: string | null
          unit_std?: string | null
          updated_at?: string
          value_std?: number | null
        }
        Relationships: []
      }
      persona_chat_messages: {
        Row: {
          chat_id: string
          citations: NonNullable<Json>
          content: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          citations?: NonNullable<Json>
          content: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          chat_id?: string
          citations?: NonNullable<Json>
          content?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "persona_chat_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "persona_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      persona_chats: {
        Row: {
          country_code: string
          created_at: string
          id: string
          persona_id: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          id?: string
          persona_id: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          country_code?: string
          created_at?: string
          id?: string
          persona_id?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "persona_chats_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "personas"
            referencedColumns: ["id"]
          },
        ]
      }
      persona_projects: {
        Row: {
          blueprint_committed_at: string | null
          blueprint_generated_at: string | null
          blueprint_proposal: Json | null
          brief_committed_at: string | null
          brief_raw: string | null
          brief_scope: Json | null
          brief_source: Json | null
          brief_uploads: NonNullable<Json>
          country_code: string
          created_at: string
          created_by: string | null
          id: string
          owner_country_code: string | null
          recruitment_brief: Json | null
          slug: string
          status: string
          title: string
          track: string
          track_chosen_at: string | null
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          blueprint_committed_at?: string | null
          blueprint_generated_at?: string | null
          blueprint_proposal?: Json | null
          brief_committed_at?: string | null
          brief_raw?: string | null
          brief_scope?: Json | null
          brief_source?: Json | null
          brief_uploads?: NonNullable<Json>
          country_code: string
          created_at?: string
          created_by?: string | null
          id?: string
          owner_country_code?: string | null
          recruitment_brief?: Json | null
          slug: string
          status?: string
          title: string
          track?: string
          track_chosen_at?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          blueprint_committed_at?: string | null
          blueprint_generated_at?: string | null
          blueprint_proposal?: Json | null
          brief_committed_at?: string | null
          brief_raw?: string | null
          brief_scope?: Json | null
          brief_source?: Json | null
          brief_uploads?: NonNullable<Json>
          country_code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          owner_country_code?: string | null
          recruitment_brief?: Json | null
          slug?: string
          status?: string
          title?: string
          track?: string
          track_chosen_at?: string | null
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: []
      }
      persona_segment_members: {
        Row: {
          persona_id: string
          segment_id: string
        }
        ComputedFields: never
        Insert: {
          persona_id: string
          segment_id: string
        }
        Update: {
          persona_id?: string
          segment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "persona_segment_members_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "personas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "persona_segment_members_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "persona_segments"
            referencedColumns: ["id"]
          },
        ]
      }
      persona_segments: {
        Row: {
          country_code: string
          created_at: string
          distribution: NonNullable<Json>
          id: string
          label: string
          owner_country_code: string | null
          owner_user_id: string | null
          project_id: string | null
          prompt: string
          size: number
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          distribution?: NonNullable<Json>
          id?: string
          label: string
          owner_country_code?: string | null
          owner_user_id?: string | null
          project_id?: string | null
          prompt: string
          size?: number
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          distribution?: NonNullable<Json>
          id?: string
          label?: string
          owner_country_code?: string | null
          owner_user_id?: string | null
          project_id?: string | null
          prompt?: string
          size?: number
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "persona_segments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      persona_study_drafts: {
        Row: {
          autorun_status: Json | null
          brief_raw: string | null
          brief_scope: Json | null
          cast_draft: Json | null
          country_code: string
          created_at: string
          created_by: string | null
          id: string
          locked_at: string | null
          locked_by: string | null
          outcome_blueprint: Json | null
          outcome_raw: string | null
          owner_country_code: string | null
          phase_log: NonNullable<Json>
          project_id: string | null
          step: string
          study_id: string | null
          title: string | null
          updated_at: string
          uploads: NonNullable<Json>
          visibility: string
        }
        ComputedFields: never
        Insert: {
          autorun_status?: Json | null
          brief_raw?: string | null
          brief_scope?: Json | null
          cast_draft?: Json | null
          country_code: string
          created_at?: string
          created_by?: string | null
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          outcome_blueprint?: Json | null
          outcome_raw?: string | null
          owner_country_code?: string | null
          phase_log?: NonNullable<Json>
          project_id?: string | null
          step?: string
          study_id?: string | null
          title?: string | null
          updated_at?: string
          uploads?: NonNullable<Json>
          visibility?: string
        }
        Update: {
          autorun_status?: Json | null
          brief_raw?: string | null
          brief_scope?: Json | null
          cast_draft?: Json | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          outcome_blueprint?: Json | null
          outcome_raw?: string | null
          owner_country_code?: string | null
          phase_log?: NonNullable<Json>
          project_id?: string | null
          step?: string
          study_id?: string | null
          title?: string | null
          updated_at?: string
          uploads?: NonNullable<Json>
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "persona_study_drafts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      personas: {
        Row: {
          archetype: string | null
          attributes: NonNullable<Json>
          citations: NonNullable<Json>
          country_code: string
          created_at: string
          grounding_refs: NonNullable<Json>
          id: string
          name: string
          ocean: NonNullable<Json>
          origin: string
          owner_country_code: string | null
          owner_user_id: string | null
          summary: string | null
          updated_at: string
          uploaded_by: string | null
          version: number
          visibility: string
        }
        ComputedFields: never
        Insert: {
          archetype?: string | null
          attributes?: NonNullable<Json>
          citations?: NonNullable<Json>
          country_code: string
          created_at?: string
          grounding_refs?: NonNullable<Json>
          id?: string
          name: string
          ocean?: NonNullable<Json>
          origin?: string
          owner_country_code?: string | null
          owner_user_id?: string | null
          summary?: string | null
          updated_at?: string
          uploaded_by?: string | null
          version?: number
          visibility?: string
        }
        Update: {
          archetype?: string | null
          attributes?: NonNullable<Json>
          citations?: NonNullable<Json>
          country_code?: string
          created_at?: string
          grounding_refs?: NonNullable<Json>
          id?: string
          name?: string
          ocean?: NonNullable<Json>
          origin?: string
          owner_country_code?: string | null
          owner_user_id?: string | null
          summary?: string | null
          updated_at?: string
          uploaded_by?: string | null
          version?: number
          visibility?: string
        }
        Relationships: []
      }
      portfolio_persona_sets: {
        Row: {
          approval_mode: string | null
          approved_at: string | null
          approved_by: string | null
          base_set_id: string | null
          context: NonNullable<Json>
          context_hash: string | null
          created_at: string
          created_by: string | null
          design_matrix: NonNullable<Json>
          id: string
          kind: string
          lock_until: string | null
          model: string | null
          phase: string
          phase_log: NonNullable<Json>
          portfolio_code: string
          proposed_skills: NonNullable<Json>
          returned_at: string | null
          returned_by: string | null
          returned_note: string | null
          run_error: string | null
          run_state: string
          scope_key: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          target_size: number
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approval_mode?: string | null
          approved_at?: string | null
          approved_by?: string | null
          base_set_id?: string | null
          context?: NonNullable<Json>
          context_hash?: string | null
          created_at?: string
          created_by?: string | null
          design_matrix?: NonNullable<Json>
          id?: string
          kind?: string
          lock_until?: string | null
          model?: string | null
          phase?: string
          phase_log?: NonNullable<Json>
          portfolio_code: string
          proposed_skills?: NonNullable<Json>
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          run_error?: string | null
          run_state?: string
          scope_key: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          target_size?: number
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          approval_mode?: string | null
          approved_at?: string | null
          approved_by?: string | null
          base_set_id?: string | null
          context?: NonNullable<Json>
          context_hash?: string | null
          created_at?: string
          created_by?: string | null
          design_matrix?: NonNullable<Json>
          id?: string
          kind?: string
          lock_until?: string | null
          model?: string | null
          phase?: string
          phase_log?: NonNullable<Json>
          portfolio_code?: string
          proposed_skills?: NonNullable<Json>
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          run_error?: string | null
          run_state?: string
          scope_key?: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          target_size?: number
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_persona_sets_base_set_id_fkey"
            columns: ["base_set_id"]
            isOneToOne: false
            referencedRelation: "portfolio_persona_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portfolio_persona_sets_portfolio_code_fkey"
            columns: ["portfolio_code"]
            isOneToOne: false
            referencedRelation: "ministry_portfolios"
            referencedColumns: ["code"]
          },
        ]
      }
      portfolio_persona_syntheses: {
        Row: {
          aggregates: NonNullable<Json>
          citations: NonNullable<Json>
          created_at: string
          edited_at: string | null
          edited_by: string | null
          id: string
          input_synthesis_ids: string[]
          model: string | null
          narrative_md: string
          portfolio_code: string
          profile: NonNullable<Json>
          scope_key: string
          set_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aggregates?: NonNullable<Json>
          citations?: NonNullable<Json>
          created_at?: string
          edited_at?: string | null
          edited_by?: string | null
          id?: string
          input_synthesis_ids?: string[]
          model?: string | null
          narrative_md?: string
          portfolio_code: string
          profile?: NonNullable<Json>
          scope_key: string
          set_id: string
          updated_at?: string
        }
        Update: {
          aggregates?: NonNullable<Json>
          citations?: NonNullable<Json>
          created_at?: string
          edited_at?: string | null
          edited_by?: string | null
          id?: string
          input_synthesis_ids?: string[]
          model?: string | null
          narrative_md?: string
          portfolio_code?: string
          profile?: NonNullable<Json>
          scope_key?: string
          set_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_persona_syntheses_portfolio_code_fkey"
            columns: ["portfolio_code"]
            isOneToOne: false
            referencedRelation: "ministry_portfolios"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "portfolio_persona_syntheses_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: true
            referencedRelation: "portfolio_persona_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_personas: {
        Row: {
          archetype: string
          attributes: NonNullable<Json>
          career_route: string
          citations: NonNullable<Json>
          created_at: string
          decision_style: NonNullable<Json>
          id: string
          matrix_cell: NonNullable<Json>
          model: string | null
          name: string
          normalized_key: string
          ocean: NonNullable<Json>
          qa: NonNullable<Json>
          scope_key: string
          set_id: string
          skills: NonNullable<Json>
          slot_index: number
          summary: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archetype?: string
          attributes?: NonNullable<Json>
          career_route?: string
          citations?: NonNullable<Json>
          created_at?: string
          decision_style?: NonNullable<Json>
          id?: string
          matrix_cell?: NonNullable<Json>
          model?: string | null
          name: string
          normalized_key?: string
          ocean?: NonNullable<Json>
          qa?: NonNullable<Json>
          scope_key: string
          set_id: string
          skills?: NonNullable<Json>
          slot_index: number
          summary?: string
          updated_at?: string
        }
        Update: {
          archetype?: string
          attributes?: NonNullable<Json>
          career_route?: string
          citations?: NonNullable<Json>
          created_at?: string
          decision_style?: NonNullable<Json>
          id?: string
          matrix_cell?: NonNullable<Json>
          model?: string | null
          name?: string
          normalized_key?: string
          ocean?: NonNullable<Json>
          qa?: NonNullable<Json>
          scope_key?: string
          set_id?: string
          skills?: NonNullable<Json>
          slot_index?: number
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_personas_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "portfolio_persona_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_skills: {
        Row: {
          code: string
          created_at: string
          definition: string
          family: string
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          definition?: string
          family: string
          label: string
          sort_order?: number
        }
        Update: {
          code?: string
          created_at?: string
          definition?: string
          family?: string
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      press_scan_ai_usage: {
        Row: {
          calls: number
          day: string
          skipped_offtopic: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          calls?: number
          day: string
          skipped_offtopic?: number
          updated_at?: string
        }
        Update: {
          calls?: number
          day?: string
          skipped_offtopic?: number
          updated_at?: string
        }
        Relationships: []
      }
      press_scan_settings: {
        Row: {
          auto_enabled: boolean
          daily_ai_limit: number
          id: boolean
          paused_at: string | null
          paused_reason: string | null
          per_run_limit: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          auto_enabled?: boolean
          daily_ai_limit?: number
          id?: boolean
          paused_at?: string | null
          paused_reason?: string | null
          per_run_limit?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          auto_enabled?: boolean
          daily_ai_limit?: number
          id?: boolean
          paused_at?: string | null
          paused_reason?: string | null
          per_run_limit?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          default_country_code: string | null
          display_name: string | null
          id: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_country_code?: string | null
          display_name?: string | null
          id: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          default_country_code?: string | null
          display_name?: string | null
          id?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_default_country_code_fkey"
            columns: ["default_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      proforma_scenarios: {
        Row: {
          assumptions: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          model_version: string
          name: string
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assumptions?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          model_version?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          assumptions?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          model_version?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      programme_briefings: {
        Row: {
          assembled_at: string
          assembled_by: string | null
          country_code: string
          cover: NonNullable<Json>
          created_at: string
          document: NonNullable<Json>
          id: string
          project_id: string
          share_enabled: boolean
          share_token: string | null
          shared_at: string | null
          shared_publicly_at: string | null
          status: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          assembled_at?: string
          assembled_by?: string | null
          country_code: string
          cover?: NonNullable<Json>
          created_at?: string
          document?: NonNullable<Json>
          id?: string
          project_id: string
          share_enabled?: boolean
          share_token?: string | null
          shared_at?: string | null
          shared_publicly_at?: string | null
          status?: string
          updated_at?: string
          version?: number
        }
        Update: {
          assembled_at?: string
          assembled_by?: string | null
          country_code?: string
          cover?: NonNullable<Json>
          created_at?: string
          document?: NonNullable<Json>
          id?: string
          project_id?: string
          share_enabled?: boolean
          share_token?: string | null
          shared_at?: string | null
          shared_publicly_at?: string | null
          status?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "programme_briefings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      programme_decks: {
        Row: {
          assembled_at: string
          assembled_by: string | null
          briefing_id: string | null
          country_code: string
          created_at: string
          deck: NonNullable<Json>
          id: string
          project_id: string
          share_enabled: boolean
          share_token: string | null
          shared_at: string | null
          shared_publicly_at: string | null
          status: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          assembled_at?: string
          assembled_by?: string | null
          briefing_id?: string | null
          country_code: string
          created_at?: string
          deck?: NonNullable<Json>
          id?: string
          project_id: string
          share_enabled?: boolean
          share_token?: string | null
          shared_at?: string | null
          shared_publicly_at?: string | null
          status?: string
          updated_at?: string
          version?: number
        }
        Update: {
          assembled_at?: string
          assembled_by?: string | null
          briefing_id?: string | null
          country_code?: string
          created_at?: string
          deck?: NonNullable<Json>
          id?: string
          project_id?: string
          share_enabled?: boolean
          share_token?: string | null
          shared_at?: string | null
          shared_publicly_at?: string | null
          status?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "programme_decks_briefing_id_fkey"
            columns: ["briefing_id"]
            isOneToOne: false
            referencedRelation: "programme_briefings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programme_decks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      programme_deliverables: {
        Row: {
          assignee_id: string | null
          blocked_reason: string | null
          country_code: string
          created_at: string
          detail: string | null
          due_on: string | null
          id: string
          kind: string | null
          milestone_id: string | null
          notes: NonNullable<Json>
          owner: string | null
          plan_id: string
          position: number
          status: string
          storage_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          blocked_reason?: string | null
          country_code: string
          created_at?: string
          detail?: string | null
          due_on?: string | null
          id?: string
          kind?: string | null
          milestone_id?: string | null
          notes?: NonNullable<Json>
          owner?: string | null
          plan_id: string
          position?: number
          status?: string
          storage_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          blocked_reason?: string | null
          country_code?: string
          created_at?: string
          detail?: string | null
          due_on?: string | null
          id?: string
          kind?: string | null
          milestone_id?: string | null
          notes?: NonNullable<Json>
          owner?: string | null
          plan_id?: string
          position?: number
          status?: string
          storage_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programme_deliverables_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "programme_team"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programme_deliverables_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "programme_milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programme_deliverables_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "programme_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      programme_milestones: {
        Row: {
          assignee_id: string | null
          blocked_reason: string | null
          country_code: string
          created_at: string
          detail: string | null
          due_on: string | null
          id: string
          notes: NonNullable<Json>
          owner: string | null
          phase_id: string | null
          plan_id: string
          position: number
          starts_on: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          blocked_reason?: string | null
          country_code: string
          created_at?: string
          detail?: string | null
          due_on?: string | null
          id?: string
          notes?: NonNullable<Json>
          owner?: string | null
          phase_id?: string | null
          plan_id: string
          position?: number
          starts_on?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          blocked_reason?: string | null
          country_code?: string
          created_at?: string
          detail?: string | null
          due_on?: string | null
          id?: string
          notes?: NonNullable<Json>
          owner?: string | null
          phase_id?: string | null
          plan_id?: string
          position?: number
          starts_on?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programme_milestones_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "programme_team"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programme_milestones_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "programme_phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programme_milestones_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "programme_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      programme_phases: {
        Row: {
          country_code: string
          created_at: string
          ends_on: string | null
          id: string
          intent: string | null
          name: string
          plan_id: string
          position: number
          starts_on: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          ends_on?: string | null
          id?: string
          intent?: string | null
          name: string
          plan_id: string
          position?: number
          starts_on?: string | null
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          ends_on?: string | null
          id?: string
          intent?: string | null
          name?: string
          plan_id?: string
          position?: number
          starts_on?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programme_phases_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "programme_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      programme_plans: {
        Row: {
          audience: NonNullable<Json>
          committed_at: string | null
          country_code: string
          created_at: string
          created_by: string | null
          ends_on: string | null
          id: string
          method_mix: NonNullable<Json>
          objectives: NonNullable<Json>
          owner_country_code: string | null
          project_id: string
          rationale: NonNullable<Json>
          raw_proposal: Json | null
          risks: NonNullable<Json>
          starts_on: string | null
          status: string
          summary: string | null
          updated_at: string
          uploaded_by: string | null
          version: number
          visibility: string
        }
        ComputedFields: never
        Insert: {
          audience?: NonNullable<Json>
          committed_at?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          ends_on?: string | null
          id?: string
          method_mix?: NonNullable<Json>
          objectives?: NonNullable<Json>
          owner_country_code?: string | null
          project_id: string
          rationale?: NonNullable<Json>
          raw_proposal?: Json | null
          risks?: NonNullable<Json>
          starts_on?: string | null
          status?: string
          summary?: string | null
          updated_at?: string
          uploaded_by?: string | null
          version?: number
          visibility?: string
        }
        Update: {
          audience?: NonNullable<Json>
          committed_at?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          ends_on?: string | null
          id?: string
          method_mix?: NonNullable<Json>
          objectives?: NonNullable<Json>
          owner_country_code?: string | null
          project_id?: string
          rationale?: NonNullable<Json>
          raw_proposal?: Json | null
          risks?: NonNullable<Json>
          starts_on?: string | null
          status?: string
          summary?: string | null
          updated_at?: string
          uploaded_by?: string | null
          version?: number
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "programme_plans_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      programme_team: {
        Row: {
          country_code: string
          created_at: string
          email: string | null
          id: string
          name: string
          project_id: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          email?: string | null
          id?: string
          name: string
          project_id: string
          role?: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          project_id?: string
          role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programme_team_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      reconciliation_notes: {
        Row: {
          country_code: string
          created_at: string
          created_by: string
          id: string
          note: string
          residual_pct: number | null
          resolved_at: string | null
          resolved_by: string | null
          subject_key: string
          subject_kind: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by: string
          id?: string
          note: string
          residual_pct?: number | null
          resolved_at?: string | null
          resolved_by?: string | null
          subject_key: string
          subject_kind: string
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string
          id?: string
          note?: string
          residual_pct?: number | null
          resolved_at?: string | null
          resolved_by?: string | null
          subject_key?: string
          subject_kind?: string
        }
        Relationships: []
      }
      reporting_standards: {
        Row: {
          body: string
          category: string
          code: string
          created_at: string
          name: string
          summary: string | null
          url: string | null
          version: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          category: string
          code: string
          created_at?: string
          name: string
          summary?: string | null
          url?: string | null
          version?: string | null
        }
        Update: {
          body?: string
          category?: string
          code?: string
          created_at?: string
          name?: string
          summary?: string | null
          url?: string | null
          version?: string | null
        }
        Relationships: []
      }
      reputation_channel_settings: {
        Row: {
          auto_send_categories: string[]
          channel: string
          country_code: string
          id: string
          ministry_id: string
          reply_mode: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          auto_send_categories?: string[]
          channel: string
          country_code: string
          id?: string
          ministry_id: string
          reply_mode?: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          auto_send_categories?: string[]
          channel?: string
          country_code?: string
          id?: string
          ministry_id?: string
          reply_mode?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "reputation_channel_settings_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "reputation_channel_settings_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      reputation_mentions: {
        Row: {
          action_reason: string | null
          author_handle: string | null
          channel: string
          country_code: string
          created_at: string
          excerpt: string | null
          id: string
          ministry_id: string
          normalized_url: string
          priority: string
          published_at: string
          reach: number
          recommended_action: string
          risk_level: string
          sentiment: string
          sentiment_score: number
          source_name: string
          source_tier: string
          status: string
          title: string
          topic: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          action_reason?: string | null
          author_handle?: string | null
          channel: string
          country_code: string
          created_at?: string
          excerpt?: string | null
          id?: string
          ministry_id: string
          normalized_url: string
          priority?: string
          published_at?: string
          reach?: number
          recommended_action?: string
          risk_level?: string
          sentiment?: string
          sentiment_score?: number
          source_name: string
          source_tier?: string
          status?: string
          title: string
          topic?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          action_reason?: string | null
          author_handle?: string | null
          channel?: string
          country_code?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          ministry_id?: string
          normalized_url?: string
          priority?: string
          published_at?: string
          reach?: number
          recommended_action?: string
          risk_level?: string
          sentiment?: string
          sentiment_score?: number
          source_name?: string
          source_tier?: string
          status?: string
          title?: string
          topic?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "reputation_mentions_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "reputation_mentions_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      reputation_replies: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          country_code: string
          created_at: string
          created_by: string
          draft_text: string
          id: string
          mention_id: string
          ministry_id: string
          mode: string
          sent_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          country_code: string
          created_at?: string
          created_by: string
          draft_text: string
          id?: string
          mention_id: string
          ministry_id: string
          mode?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          country_code?: string
          created_at?: string
          created_by?: string
          draft_text?: string
          id?: string
          mention_id?: string
          ministry_id?: string
          mode?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reputation_replies_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "reputation_replies_mention_id_fkey"
            columns: ["mention_id"]
            isOneToOne: false
            referencedRelation: "reputation_mentions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reputation_replies_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
        ]
      }
      research_briefs: {
        Row: {
          created_at: string
          id: string
          prompt: string
          recency: string | null
          requested_by: string | null
          results: NonNullable<Json>
          scope_key: string
          sector_hint: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prompt: string
          recency?: string | null
          requested_by?: string | null
          results?: NonNullable<Json>
          scope_key: string
          sector_hint?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          prompt?: string
          recency?: string | null
          requested_by?: string | null
          results?: NonNullable<Json>
          scope_key?: string
          sector_hint?: string | null
        }
        Relationships: []
      }
      research_contacts: {
        Row: {
          confidence: string | null
          consent_status: string
          country_code: string
          created_at: string
          created_by: string | null
          email: string | null
          email_norm: string | null
          fit_reason: string | null
          full_name: string
          id: string
          last_contacted_at: string | null
          notes: string | null
          opted_out_at: string | null
          organisation: string | null
          owner_country_code: string | null
          persona_label: string | null
          phone: string | null
          phone_norm: string | null
          project_id: string | null
          proposed_run_id: string | null
          rejected_reason: string | null
          role_title: string | null
          source: string | null
          source_url: string | null
          status: string
          suggested_for: string[]
          tags: string[]
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          confidence?: string | null
          consent_status?: string
          country_code: string
          created_at?: string
          created_by?: string | null
          email?: string | null
          email_norm?: string | null
          fit_reason?: string | null
          full_name: string
          id?: string
          last_contacted_at?: string | null
          notes?: string | null
          opted_out_at?: string | null
          organisation?: string | null
          owner_country_code?: string | null
          persona_label?: string | null
          phone?: string | null
          phone_norm?: string | null
          project_id?: string | null
          proposed_run_id?: string | null
          rejected_reason?: string | null
          role_title?: string | null
          source?: string | null
          source_url?: string | null
          status?: string
          suggested_for?: string[]
          tags?: string[]
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          confidence?: string | null
          consent_status?: string
          country_code?: string
          created_at?: string
          created_by?: string | null
          email?: string | null
          email_norm?: string | null
          fit_reason?: string | null
          full_name?: string
          id?: string
          last_contacted_at?: string | null
          notes?: string | null
          opted_out_at?: string | null
          organisation?: string | null
          owner_country_code?: string | null
          persona_label?: string | null
          phone?: string | null
          phone_norm?: string | null
          project_id?: string | null
          proposed_run_id?: string | null
          rejected_reason?: string | null
          role_title?: string | null
          source?: string | null
          source_url?: string | null
          status?: string
          suggested_for?: string[]
          tags?: string[]
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_contacts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      research_invitations: {
        Row: {
          collection_id: string | null
          completed_at: string | null
          contact_id: string
          country_code: string
          created_at: string
          declined_at: string | null
          id: string
          invited_at: string | null
          opened_at: string | null
          participant_code: string
          reminder_count: number
          started_at: string | null
          status: string
          study_id: string | null
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collection_id?: string | null
          completed_at?: string | null
          contact_id: string
          country_code: string
          created_at?: string
          declined_at?: string | null
          id?: string
          invited_at?: string | null
          opened_at?: string | null
          participant_code: string
          reminder_count?: number
          started_at?: string | null
          status?: string
          study_id?: string | null
          token: string
          updated_at?: string
        }
        Update: {
          collection_id?: string | null
          completed_at?: string | null
          contact_id?: string
          country_code?: string
          created_at?: string
          declined_at?: string | null
          id?: string
          invited_at?: string | null
          opened_at?: string | null
          participant_code?: string
          reminder_count?: number
          started_at?: string | null
          status?: string
          study_id?: string | null
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_invitations_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "field_collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "research_invitations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "research_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "research_invitations_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      research_panel_members: {
        Row: {
          added_at: string
          contact_id: string
          country_code: string
          panel_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          contact_id: string
          country_code: string
          panel_id: string
        }
        Update: {
          added_at?: string
          contact_id?: string
          country_code?: string
          panel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_panel_members_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "research_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "research_panel_members_panel_id_fkey"
            columns: ["panel_id"]
            isOneToOne: false
            referencedRelation: "research_panels"
            referencedColumns: ["id"]
          },
        ]
      }
      research_panels: {
        Row: {
          country_code: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          kind: string
          name: string
          project_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          kind?: string
          name: string
          project_id?: string | null
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          kind?: string
          name?: string
          project_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "research_panels_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      research_recruitment_runs: {
        Row: {
          country_code: string
          created_at: string
          created_by: string | null
          error: string | null
          found: number
          id: string
          notes: NonNullable<Json>
          pass: number
          persona_label: string
          project_id: string
          proposed: number
          registries: NonNullable<Json>
          sources: NonNullable<Json>
          status: string
          updated_at: string
          want: number
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by?: string | null
          error?: string | null
          found?: number
          id?: string
          notes?: NonNullable<Json>
          pass?: number
          persona_label: string
          project_id: string
          proposed?: number
          registries?: NonNullable<Json>
          sources?: NonNullable<Json>
          status?: string
          updated_at?: string
          want?: number
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string | null
          error?: string | null
          found?: number
          id?: string
          notes?: NonNullable<Json>
          pass?: number
          persona_label?: string
          project_id?: string
          proposed?: number
          registries?: NonNullable<Json>
          sources?: NonNullable<Json>
          status?: string
          updated_at?: string
          want?: number
        }
        Relationships: [
          {
            foreignKeyName: "research_recruitment_runs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      scenario_promotions: {
        Row: {
          actor_id: string
          created_at: string
          from_status: Database["public"]["Enums"]["scenario_status"]
          id: string
          note: string | null
          scenario_id: string
          to_status: Database["public"]["Enums"]["scenario_status"]
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          from_status: Database["public"]["Enums"]["scenario_status"]
          id?: string
          note?: string | null
          scenario_id: string
          to_status: Database["public"]["Enums"]["scenario_status"]
        }
        Update: {
          actor_id?: string
          created_at?: string
          from_status?: Database["public"]["Enums"]["scenario_status"]
          id?: string
          note?: string | null
          scenario_id?: string
          to_status?: Database["public"]["Enums"]["scenario_status"]
        }
        Relationships: [
          {
            foreignKeyName: "scenario_promotions_scenario_id_fkey"
            columns: ["scenario_id"]
            isOneToOne: false
            referencedRelation: "scenarios"
            referencedColumns: ["id"]
          },
        ]
      }
      scenarios: {
        Row: {
          assumptions: NonNullable<Json>
          attribution: NonNullable<Json>
          author_id: string
          country_code: string
          created_at: string
          horizon_years: number
          id: string
          lever_settings: NonNullable<Json>
          ministry_id: string | null
          model_version: string
          results: NonNullable<Json>
          sector_code: string | null
          status: Database["public"]["Enums"]["scenario_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assumptions?: NonNullable<Json>
          attribution?: NonNullable<Json>
          author_id: string
          country_code: string
          created_at?: string
          horizon_years?: number
          id?: string
          lever_settings?: NonNullable<Json>
          ministry_id?: string | null
          model_version?: string
          results?: NonNullable<Json>
          sector_code?: string | null
          status?: Database["public"]["Enums"]["scenario_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assumptions?: NonNullable<Json>
          attribution?: NonNullable<Json>
          author_id?: string
          country_code?: string
          created_at?: string
          horizon_years?: number
          id?: string
          lever_settings?: NonNullable<Json>
          ministry_id?: string | null
          model_version?: string
          results?: NonNullable<Json>
          sector_code?: string | null
          status?: Database["public"]["Enums"]["scenario_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scenarios_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "scenarios_ministry_id_fkey"
            columns: ["ministry_id"]
            isOneToOne: false
            referencedRelation: "ministries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scenarios_sector_code_fkey"
            columns: ["sector_code"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["code"]
          },
        ]
      }
      sector_dossier_briefs: {
        Row: {
          brief: NonNullable<Json>
          citations: NonNullable<Json>
          context_hash: string | null
          country_code: string
          generated_at: string
          input_fingerprint: string | null
          schema_version: number
          sector_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brief: NonNullable<Json>
          citations?: NonNullable<Json>
          context_hash?: string | null
          country_code: string
          generated_at?: string
          input_fingerprint?: string | null
          schema_version?: number
          sector_code: string
          updated_at?: string
        }
        Update: {
          brief?: NonNullable<Json>
          citations?: NonNullable<Json>
          context_hash?: string | null
          country_code?: string
          generated_at?: string
          input_fingerprint?: string | null
          schema_version?: number
          sector_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      sector_dossiers: {
        Row: {
          citations: NonNullable<Json>
          confidence: string
          country_code: string
          created_at: string
          id: string
          kind: string
          owner_country_code: string | null
          payload: NonNullable<Json>
          sector_code: string
          source_ids: string[]
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          confidence?: string
          country_code: string
          created_at?: string
          id?: string
          kind: string
          owner_country_code?: string | null
          payload: NonNullable<Json>
          sector_code: string
          source_ids?: string[]
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          citations?: NonNullable<Json>
          confidence?: string
          country_code?: string
          created_at?: string
          id?: string
          kind?: string
          owner_country_code?: string | null
          payload?: NonNullable<Json>
          sector_code?: string
          source_ids?: string[]
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "sector_dossiers_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      sector_edges: {
        Row: {
          from_sector: string
          id: string
          notes: string | null
          order_rank: number
          to_sector: string
          updated_at: string
          updated_by: string | null
          weight: number
        }
        ComputedFields: never
        Insert: {
          from_sector: string
          id?: string
          notes?: string | null
          order_rank?: number
          to_sector: string
          updated_at?: string
          updated_by?: string | null
          weight?: number
        }
        Update: {
          from_sector?: string
          id?: string
          notes?: string | null
          order_rank?: number
          to_sector?: string
          updated_at?: string
          updated_by?: string | null
          weight?: number
        }
        Relationships: []
      }
      sector_plan_citations: {
        Row: {
          confidence: number | null
          country_code: string
          created_at: string
          excerpt: string | null
          id: string
          label: string
          section_id: string
          source_kind: string
          source_ref: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          country_code: string
          created_at?: string
          excerpt?: string | null
          id?: string
          label: string
          section_id: string
          source_kind: string
          source_ref: string
        }
        Update: {
          confidence?: number | null
          country_code?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          label?: string
          section_id?: string
          source_kind?: string
          source_ref?: string
        }
        Relationships: [
          {
            foreignKeyName: "sector_plan_citations_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "sector_plan_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      sector_plan_sections: {
        Row: {
          audit: NonNullable<Json>
          authored_at: string | null
          body_md: string
          context: NonNullable<Json>
          context_hash: string | null
          country_code: string
          created_at: string
          edited_at: string | null
          edited_by: string | null
          heading: string
          id: string
          model: string | null
          ordinal: number
          plan_id: string
          stage_key: string
          status: string
        }
        ComputedFields: never
        Insert: {
          audit?: NonNullable<Json>
          authored_at?: string | null
          body_md?: string
          context?: NonNullable<Json>
          context_hash?: string | null
          country_code: string
          created_at?: string
          edited_at?: string | null
          edited_by?: string | null
          heading: string
          id?: string
          model?: string | null
          ordinal: number
          plan_id: string
          stage_key: string
          status?: string
        }
        Update: {
          audit?: NonNullable<Json>
          authored_at?: string | null
          body_md?: string
          context?: NonNullable<Json>
          context_hash?: string | null
          country_code?: string
          created_at?: string
          edited_at?: string | null
          edited_by?: string | null
          heading?: string
          id?: string
          model?: string | null
          ordinal?: number
          plan_id?: string
          stage_key?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "sector_plan_sections_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "sector_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      sector_plan_snapshots: {
        Row: {
          country_code: string
          id: string
          plan_id: string
          reason: string
          sections: NonNullable<Json>
          taken_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          id?: string
          plan_id: string
          reason: string
          sections: NonNullable<Json>
          taken_at?: string
        }
        Update: {
          country_code?: string
          id?: string
          plan_id?: string
          reason?: string
          sections?: NonNullable<Json>
          taken_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sector_plan_snapshots_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "sector_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      sector_plans: {
        Row: {
          approval_mode: string | null
          approved_at: string | null
          approved_by: string | null
          commitment_id: string | null
          country_code: string
          created_at: string
          created_by: string | null
          id: string
          model: string | null
          returned_at: string | null
          returned_by: string | null
          returned_note: string | null
          scope: NonNullable<Json>
          sector_code: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approval_mode?: string | null
          approved_at?: string | null
          approved_by?: string | null
          commitment_id?: string | null
          country_code: string
          created_at?: string
          created_by?: string | null
          id?: string
          model?: string | null
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          scope?: NonNullable<Json>
          sector_code: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          approval_mode?: string | null
          approved_at?: string | null
          approved_by?: string | null
          commitment_id?: string | null
          country_code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          model?: string | null
          returned_at?: string | null
          returned_by?: string | null
          returned_note?: string | null
          scope?: NonNullable<Json>
          sector_code?: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "sector_plans_commitment_id_fkey"
            columns: ["commitment_id"]
            isOneToOne: false
            referencedRelation: "commitments"
            referencedColumns: ["id"]
          },
        ]
      }
      sector_priorities: {
        Row: {
          chosen_at: string | null
          chosen_by: string | null
          country_code: string
          created_at: string
          exit_rule: string
          id: string
          rationale: string
          retired_at: string | null
          retired_by: string | null
          retired_note: string | null
          sector_code: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chosen_at?: string | null
          chosen_by?: string | null
          country_code: string
          created_at?: string
          exit_rule?: string
          id?: string
          rationale?: string
          retired_at?: string | null
          retired_by?: string | null
          retired_note?: string | null
          sector_code: string
          status?: string
          updated_at?: string
        }
        Update: {
          chosen_at?: string | null
          chosen_by?: string | null
          country_code?: string
          created_at?: string
          exit_rule?: string
          id?: string
          rationale?: string
          retired_at?: string | null
          retired_by?: string | null
          retired_note?: string | null
          sector_code?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      sector_shortlists: {
        Row: {
          brief_md: string
          citations: NonNullable<Json>
          context_hash: string | null
          country_code: string
          generated_at: string
          generated_by: string | null
          headline: string
          id: string
          model: string | null
          recommendation: string
          score: number
          sector_code: string
        }
        ComputedFields: never
        Insert: {
          brief_md?: string
          citations?: NonNullable<Json>
          context_hash?: string | null
          country_code: string
          generated_at?: string
          generated_by?: string | null
          headline?: string
          id?: string
          model?: string | null
          recommendation: string
          score?: number
          sector_code: string
        }
        Update: {
          brief_md?: string
          citations?: NonNullable<Json>
          context_hash?: string | null
          country_code?: string
          generated_at?: string
          generated_by?: string | null
          headline?: string
          id?: string
          model?: string | null
          recommendation?: string
          score?: number
          sector_code?: string
        }
        Relationships: []
      }
      sectors: {
        Row: {
          code: string
          hue_token: string
          index: number
          isic: string | null
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          hue_token: string
          index: number
          isic?: string | null
          label: string
          sort_order: number
        }
        Update: {
          code?: string
          hue_token?: string
          index?: number
          isic?: string | null
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      series: {
        Row: {
          confidence_grade: string
          country_code: string
          created_at: string
          frequency: string
          id: string
          methodology_ref: string | null
          metric: string
          sector_code: string
          source_id: string | null
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence_grade?: string
          country_code: string
          created_at?: string
          frequency: string
          id?: string
          methodology_ref?: string | null
          metric: string
          sector_code: string
          source_id?: string | null
          unit: string
          updated_at?: string
        }
        Update: {
          confidence_grade?: string
          country_code?: string
          created_at?: string
          frequency?: string
          id?: string
          methodology_ref?: string | null
          metric?: string
          sector_code?: string
          source_id?: string | null
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "series_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "series_sector_code_fkey"
            columns: ["sector_code"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "series_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      series_points: {
        Row: {
          created_at: string
          id: string
          period: string
          revised_at: string | null
          revised_from: number | null
          series_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          period: string
          revised_at?: string | null
          revised_from?: number | null
          series_id: string
          value: number
        }
        Update: {
          created_at?: string
          id?: string
          period?: string
          revised_at?: string | null
          revised_from?: number | null
          series_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "series_points_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "series_points_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "series_freshness"
            referencedColumns: ["series_id"]
          },
        ]
      }
      service_request_deliverables: {
        Row: {
          acted_at: string | null
          attachments: NonNullable<Json>
          authored_by: string | null
          chamber: Database["public"]["Enums"]["service_request_chamber"] | null
          chamber_ref_id: string | null
          chamber_ref_kind: string | null
          citations: NonNullable<Json>
          created_at: string
          delivered_at: string | null
          id: string
          internal_body_md: string | null
          minister_body_md: string | null
          read_at: string | null
          request_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acted_at?: string | null
          attachments?: NonNullable<Json>
          authored_by?: string | null
          chamber?:
            | Database["public"]["Enums"]["service_request_chamber"]
            | null
          chamber_ref_id?: string | null
          chamber_ref_kind?: string | null
          citations?: NonNullable<Json>
          created_at?: string
          delivered_at?: string | null
          id?: string
          internal_body_md?: string | null
          minister_body_md?: string | null
          read_at?: string | null
          request_id: string
          title: string
          updated_at?: string
        }
        Update: {
          acted_at?: string | null
          attachments?: NonNullable<Json>
          authored_by?: string | null
          chamber?:
            | Database["public"]["Enums"]["service_request_chamber"]
            | null
          chamber_ref_id?: string | null
          chamber_ref_kind?: string | null
          citations?: NonNullable<Json>
          created_at?: string
          delivered_at?: string | null
          id?: string
          internal_body_md?: string | null
          minister_body_md?: string | null
          read_at?: string | null
          request_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_request_deliverables_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      service_request_drafts: {
        Row: {
          attachments: NonNullable<Json>
          chamber_confidence: number | null
          channel: Database["public"]["Enums"]["service_request_channel"] | null
          country_code: string
          created_at: string
          id: string
          internal_chamber:
            | Database["public"]["Enums"]["service_request_chamber"]
            | null
          minister_summary: string | null
          raw_text: string | null
          request_card: NonNullable<Json>
          step: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          chamber_confidence?: number | null
          channel?:
            | Database["public"]["Enums"]["service_request_channel"]
            | null
          country_code: string
          created_at?: string
          id?: string
          internal_chamber?:
            | Database["public"]["Enums"]["service_request_chamber"]
            | null
          minister_summary?: string | null
          raw_text?: string | null
          request_card?: NonNullable<Json>
          step?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          attachments?: NonNullable<Json>
          chamber_confidence?: number | null
          channel?:
            | Database["public"]["Enums"]["service_request_channel"]
            | null
          country_code?: string
          created_at?: string
          id?: string
          internal_chamber?:
            | Database["public"]["Enums"]["service_request_chamber"]
            | null
          minister_summary?: string | null
          raw_text?: string | null
          request_card?: NonNullable<Json>
          step?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      service_request_events: {
        Row: {
          actor_id: string | null
          actor_kind: string
          created_at: string
          event_type: string
          id: string
          internal_note: string | null
          minister_summary: string | null
          payload: NonNullable<Json>
          request_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_kind?: string
          created_at?: string
          event_type: string
          id?: string
          internal_note?: string | null
          minister_summary?: string | null
          payload?: NonNullable<Json>
          request_id: string
        }
        Update: {
          actor_id?: string | null
          actor_kind?: string
          created_at?: string
          event_type?: string
          id?: string
          internal_note?: string | null
          minister_summary?: string | null
          payload?: NonNullable<Json>
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_request_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      service_requests: {
        Row: {
          accepted_at: string | null
          assigned_to: string | null
          attachments: NonNullable<Json>
          built_on: NonNullable<Json>
          chamber_confidence: number | null
          country_code: string
          created_at: string
          deliverable_shape: string | null
          delivered_at: string | null
          expected_by: string | null
          id: string
          internal_chamber:
            | Database["public"]["Enums"]["service_request_chamber"]
            | null
          internal_notes: string | null
          minister_summary: string | null
          question: string
          raw_intake: string | null
          requester_id: string
          requester_name: string | null
          requester_title: string | null
          status: Database["public"]["Enums"]["service_request_status"]
          submitted_at: string
          submitted_channel:
            | Database["public"]["Enums"]["service_request_channel"]
            | null
          updated_at: string
          when_needed: string | null
          why_it_matters: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          assigned_to?: string | null
          attachments?: NonNullable<Json>
          built_on?: NonNullable<Json>
          chamber_confidence?: number | null
          country_code: string
          created_at?: string
          deliverable_shape?: string | null
          delivered_at?: string | null
          expected_by?: string | null
          id?: string
          internal_chamber?:
            | Database["public"]["Enums"]["service_request_chamber"]
            | null
          internal_notes?: string | null
          minister_summary?: string | null
          question: string
          raw_intake?: string | null
          requester_id: string
          requester_name?: string | null
          requester_title?: string | null
          status?: Database["public"]["Enums"]["service_request_status"]
          submitted_at?: string
          submitted_channel?:
            | Database["public"]["Enums"]["service_request_channel"]
            | null
          updated_at?: string
          when_needed?: string | null
          why_it_matters?: string | null
        }
        Update: {
          accepted_at?: string | null
          assigned_to?: string | null
          attachments?: NonNullable<Json>
          built_on?: NonNullable<Json>
          chamber_confidence?: number | null
          country_code?: string
          created_at?: string
          deliverable_shape?: string | null
          delivered_at?: string | null
          expected_by?: string | null
          id?: string
          internal_chamber?:
            | Database["public"]["Enums"]["service_request_chamber"]
            | null
          internal_notes?: string | null
          minister_summary?: string | null
          question?: string
          raw_intake?: string | null
          requester_id?: string
          requester_name?: string | null
          requester_title?: string | null
          status?: Database["public"]["Enums"]["service_request_status"]
          submitted_at?: string
          submitted_channel?:
            | Database["public"]["Enums"]["service_request_channel"]
            | null
          updated_at?: string
          when_needed?: string | null
          why_it_matters?: string | null
        }
        Relationships: []
      }
      site_gallery_images: {
        Row: {
          alt: string
          caption: string | null
          created_at: string
          id: string
          sort_order: number
          storage_path: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt?: string
          caption?: string | null
          created_at?: string
          id?: string
          sort_order?: number
          storage_path: string
          url: string
        }
        Update: {
          alt?: string
          caption?: string | null
          created_at?: string
          id?: string
          sort_order?: number
          storage_path?: string
          url?: string
        }
        Relationships: []
      }
      source_candidates: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          country_code: string
          created_at: string
          id: string
          rationale: string | null
          status: string
          suggested_by_model: string | null
          suggested_for_kpi: string | null
          title: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          country_code: string
          created_at?: string
          id?: string
          rationale?: string | null
          status?: string
          suggested_by_model?: string | null
          suggested_for_kpi?: string | null
          title?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          country_code?: string
          created_at?: string
          id?: string
          rationale?: string | null
          status?: string
          suggested_by_model?: string | null
          suggested_for_kpi?: string | null
          title?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_candidates_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      source_health_checks: {
        Row: {
          checked_at: string
          country_code: string
          error: string | null
          http_status: number | null
          id: string
          latency_ms: number | null
          ok: boolean
          source_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          country_code: string
          error?: string | null
          http_status?: number | null
          id?: string
          latency_ms?: number | null
          ok?: boolean
          source_id: string
        }
        Update: {
          checked_at?: string
          country_code?: string
          error?: string | null
          http_status?: number | null
          id?: string
          latency_ms?: number | null
          ok?: boolean
          source_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_health_checks_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "country_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      source_suppressions: {
        Row: {
          active: boolean
          actor_id: string | null
          created_at: string
          id: string
          reason: string | null
          scope_key: string
          source_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          actor_id?: string | null
          created_at?: string
          id?: string
          reason?: string | null
          scope_key: string
          source_id: string
        }
        Update: {
          active?: boolean
          actor_id?: string | null
          created_at?: string
          id?: string
          reason?: string | null
          scope_key?: string
          source_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_suppressions_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      sources: {
        Row: {
          country_code: string | null
          created_at: string
          grade: string
          id: string
          kind: string
          name: string
          sector_code: string | null
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          grade?: string
          id?: string
          kind: string
          name: string
          sector_code?: string | null
          updated_at?: string
          url?: string | null
        }
        Update: {
          country_code?: string | null
          created_at?: string
          grade?: string
          id?: string
          kind?: string
          name?: string
          sector_code?: string | null
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sources_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "sources_sector_code_fkey"
            columns: ["sector_code"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["code"]
          },
        ]
      }
      sovereign_eye_scenes: {
        Row: {
          camera: NonNullable<Json>
          country_code: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          layers: NonNullable<Json>
          notes: string | null
          share_token: string | null
          title: string
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          camera?: NonNullable<Json>
          country_code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          layers?: NonNullable<Json>
          notes?: string | null
          share_token?: string | null
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          camera?: NonNullable<Json>
          country_code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          layers?: NonNullable<Json>
          notes?: string | null
          share_token?: string | null
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "sovereign_eye_scenes_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      standard_kpi_mappings: {
        Row: {
          confidence: number | null
          country_code: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          kpi_code: string
          rationale: string | null
          requirement_id: string
          status: string
          suggested_by: string | null
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          country_code: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          kpi_code: string
          rationale?: string | null
          requirement_id: string
          status?: string
          suggested_by?: string | null
        }
        Update: {
          confidence?: number | null
          country_code?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          kpi_code?: string
          rationale?: string | null
          requirement_id?: string
          status?: string
          suggested_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "standard_kpi_mappings_requirement_id_fkey"
            columns: ["requirement_id"]
            isOneToOne: false
            referencedRelation: "standard_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      standard_requirements: {
        Row: {
          clause: string | null
          created_at: string
          frequency: string
          id: string
          impact: string
          kpi_codes: string[]
          label: string
          max_lag_months: number
          req_key: string
          standard_code: string
        }
        ComputedFields: never
        Insert: {
          clause?: string | null
          created_at?: string
          frequency?: string
          id?: string
          impact?: string
          kpi_codes?: string[]
          label: string
          max_lag_months?: number
          req_key: string
          standard_code: string
        }
        Update: {
          clause?: string | null
          created_at?: string
          frequency?: string
          id?: string
          impact?: string
          kpi_codes?: string[]
          label?: string
          max_lag_months?: number
          req_key?: string
          standard_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "standard_requirements_standard_code_fkey"
            columns: ["standard_code"]
            isOneToOne: false
            referencedRelation: "reporting_standards"
            referencedColumns: ["code"]
          },
        ]
      }
      standards_audit_snapshots: {
        Row: {
          by_standard: NonNullable<Json>
          computed_at: string
          country_code: string
          counts: NonNullable<Json>
          coverage_pct: number
          id: string
          period_label: string
          rows: NonNullable<Json>
          weighted_pct: number
        }
        ComputedFields: never
        Insert: {
          by_standard: NonNullable<Json>
          computed_at?: string
          country_code: string
          counts: NonNullable<Json>
          coverage_pct: number
          id?: string
          period_label: string
          rows: NonNullable<Json>
          weighted_pct: number
        }
        Update: {
          by_standard?: NonNullable<Json>
          computed_at?: string
          country_code?: string
          counts?: NonNullable<Json>
          coverage_pct?: number
          id?: string
          period_label?: string
          rows?: NonNullable<Json>
          weighted_pct?: number
        }
        Relationships: []
      }
      statutory_bodies: {
        Row: {
          acronym: string | null
          act_year: number | null
          board_chair: string | null
          citations: NonNullable<Json>
          confidence: string
          contact: NonNullable<Json>
          country_code: string
          created_at: string
          enabling_act: string | null
          head_name: string | null
          head_title: string | null
          id: string
          kind: string
          mandate: string
          name: string
          origin: string
          parent_ministry_slug: string | null
          sector_code: string | null
          services: NonNullable<Json>
          slug: string
          source_url: string | null
          status: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
          visibility: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          acronym?: string | null
          act_year?: number | null
          board_chair?: string | null
          citations?: NonNullable<Json>
          confidence?: string
          contact?: NonNullable<Json>
          country_code: string
          created_at?: string
          enabling_act?: string | null
          head_name?: string | null
          head_title?: string | null
          id?: string
          kind?: string
          mandate?: string
          name: string
          origin?: string
          parent_ministry_slug?: string | null
          sector_code?: string | null
          services?: NonNullable<Json>
          slug: string
          source_url?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          visibility?: string
          website?: string | null
        }
        Update: {
          acronym?: string | null
          act_year?: number | null
          board_chair?: string | null
          citations?: NonNullable<Json>
          confidence?: string
          contact?: NonNullable<Json>
          country_code?: string
          created_at?: string
          enabling_act?: string | null
          head_name?: string | null
          head_title?: string | null
          id?: string
          kind?: string
          mandate?: string
          name?: string
          origin?: string
          parent_ministry_slug?: string | null
          sector_code?: string | null
          services?: NonNullable<Json>
          slug?: string
          source_url?: string | null
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          visibility?: string
          website?: string | null
        }
        Relationships: []
      }
      strategy_statements: {
        Row: {
          approvals: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          scope_key: string
          sector_code: string
          seven_part: NonNullable<Json>
          sources: NonNullable<Json>
          status: string
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          approvals?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          scope_key: string
          sector_code: string
          seven_part?: NonNullable<Json>
          sources?: NonNullable<Json>
          status?: string
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          approvals?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          scope_key?: string
          sector_code?: string
          seven_part?: NonNullable<Json>
          sources?: NonNullable<Json>
          status?: string
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      studies: {
        Row: {
          config: NonNullable<Json>
          country_code: string
          created_at: string
          id: string
          kind: string
          method: string | null
          mode: string
          objective: string | null
          owner_country_code: string | null
          owner_user_id: string | null
          programme_milestone_id: string | null
          project_id: string | null
          segment_id: string | null
          status: string
          title: string
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          country_code: string
          created_at?: string
          id?: string
          kind: string
          method?: string | null
          mode?: string
          objective?: string | null
          owner_country_code?: string | null
          owner_user_id?: string | null
          programme_milestone_id?: string | null
          project_id?: string | null
          segment_id?: string | null
          status?: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          config?: NonNullable<Json>
          country_code?: string
          created_at?: string
          id?: string
          kind?: string
          method?: string | null
          mode?: string
          objective?: string | null
          owner_country_code?: string | null
          owner_user_id?: string | null
          programme_milestone_id?: string | null
          project_id?: string | null
          segment_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "studies_programme_milestone_id_fkey"
            columns: ["programme_milestone_id"]
            isOneToOne: false
            referencedRelation: "programme_milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "studies_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "studies_segment_id_fkey"
            columns: ["segment_id"]
            isOneToOne: false
            referencedRelation: "persona_segments"
            referencedColumns: ["id"]
          },
        ]
      }
      study_evidence: {
        Row: {
          chunk_id: string | null
          country_code: string
          created_at: string
          document_id: string | null
          draft_id: string | null
          id: string
          origin: string
          owner_country_code: string | null
          snippet: string | null
          source_id: string | null
          study_id: string | null
          title: string | null
          uploaded_by: string | null
          url: string | null
          visibility: string
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          chunk_id?: string | null
          country_code: string
          created_at?: string
          document_id?: string | null
          draft_id?: string | null
          id?: string
          origin: string
          owner_country_code?: string | null
          snippet?: string | null
          source_id?: string | null
          study_id?: string | null
          title?: string | null
          uploaded_by?: string | null
          url?: string | null
          visibility?: string
          weight?: number | null
        }
        Update: {
          chunk_id?: string | null
          country_code?: string
          created_at?: string
          document_id?: string | null
          draft_id?: string | null
          id?: string
          origin?: string
          owner_country_code?: string | null
          snippet?: string | null
          source_id?: string | null
          study_id?: string | null
          title?: string | null
          uploaded_by?: string | null
          url?: string | null
          visibility?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "study_evidence_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "persona_study_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_evidence_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      study_instruments: {
        Row: {
          body: NonNullable<Json>
          country_code: string
          created_at: string
          id: string
          kind: string
          owner_country_code: string | null
          study_id: string
          title: string
          updated_at: string
          uploaded_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          body: NonNullable<Json>
          country_code: string
          created_at?: string
          id?: string
          kind: string
          owner_country_code?: string | null
          study_id: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Update: {
          body?: NonNullable<Json>
          country_code?: string
          created_at?: string
          id?: string
          kind?: string
          owner_country_code?: string | null
          study_id?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_instruments_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      study_program_reports: {
        Row: {
          brief_snapshot: NonNullable<Json>
          citations: NonNullable<Json>
          country_code: string
          created_at: string
          id: string
          model: string | null
          project_id: string | null
          sections: NonNullable<Json>
          studies_snapshot: NonNullable<Json>
          summary_md: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brief_snapshot?: NonNullable<Json>
          citations?: NonNullable<Json>
          country_code: string
          created_at?: string
          id?: string
          model?: string | null
          project_id?: string | null
          sections?: NonNullable<Json>
          studies_snapshot?: NonNullable<Json>
          summary_md?: string
          updated_at?: string
        }
        Update: {
          brief_snapshot?: NonNullable<Json>
          citations?: NonNullable<Json>
          country_code?: string
          created_at?: string
          id?: string
          model?: string | null
          project_id?: string | null
          sections?: NonNullable<Json>
          studies_snapshot?: NonNullable<Json>
          summary_md?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_program_reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "persona_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      study_questions: {
        Row: {
          created_at: string
          id: string
          kind: string
          options: NonNullable<Json>
          ord: number
          prompt: string
          study_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          options?: NonNullable<Json>
          ord: number
          prompt: string
          study_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          options?: NonNullable<Json>
          ord?: number
          prompt?: string
          study_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_questions_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      study_reports: {
        Row: {
          citations: NonNullable<Json>
          context: NonNullable<Json>
          created_at: string
          id: string
          study_id: string
          summary_md: string
          themes: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          context?: NonNullable<Json>
          created_at?: string
          id?: string
          study_id: string
          summary_md?: string
          themes?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          citations?: NonNullable<Json>
          context?: NonNullable<Json>
          created_at?: string
          id?: string
          study_id?: string
          summary_md?: string
          themes?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_reports_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: true
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      study_responses: {
        Row: {
          answer: NonNullable<Json>
          citations: NonNullable<Json>
          created_at: string
          id: string
          model: string | null
          persona_id: string
          question_id: string | null
          rationale: string | null
          study_id: string
        }
        ComputedFields: never
        Insert: {
          answer?: NonNullable<Json>
          citations?: NonNullable<Json>
          created_at?: string
          id?: string
          model?: string | null
          persona_id: string
          question_id?: string | null
          rationale?: string | null
          study_id: string
        }
        Update: {
          answer?: NonNullable<Json>
          citations?: NonNullable<Json>
          created_at?: string
          id?: string
          model?: string | null
          persona_id?: string
          question_id?: string | null
          rationale?: string | null
          study_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_responses_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "personas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "study_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_responses_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      study_transcripts: {
        Row: {
          citations: NonNullable<Json>
          created_at: string
          id: string
          ord: number
          persona_id: string | null
          speaker: string
          study_id: string
          utterance: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          created_at?: string
          id?: string
          ord: number
          persona_id?: string | null
          speaker: string
          study_id: string
          utterance: string
        }
        Update: {
          citations?: NonNullable<Json>
          created_at?: string
          id?: string
          ord?: number
          persona_id?: string | null
          speaker?: string
          study_id?: string
          utterance?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_transcripts_persona_id_fkey"
            columns: ["persona_id"]
            isOneToOne: false
            referencedRelation: "personas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_transcripts_study_id_fkey"
            columns: ["study_id"]
            isOneToOne: false
            referencedRelation: "studies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          country_code: string | null
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          country_code?: string | null
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      series_freshness: {
        Row: {
          age_days: number | null
          confidence_grade: string | null
          country_code: string | null
          frequency: string | null
          last_period: string | null
          metric: string | null
          points_count: number | null
          sector_code: string | null
          series_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "series_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "series_sector_code_fkey"
            columns: ["sector_code"]
            isOneToOne: false
            referencedRelation: "sectors"
            referencedColumns: ["code"]
          },
        ]
      }
    }
    Functions: {
      access_allowed: {
        Args: { _email: string; _user_id: string }
        Returns: boolean
      }
      arm_directive_sweep: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      can_approve_egov: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      can_approve_investment: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      can_approve_portfolio: {
        Args: { _scope: string; _user_id: string }
        Returns: boolean
      }
      can_approve_protocol: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      can_approve_sector: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      can_manage_compliance: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      can_read_portfolio_scope: {
        Args: { _scope: string; _user_id: string }
        Returns: boolean
      }
      can_sole_approve_egov: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      can_sole_approve_portfolio: {
        Args: { _scope: string; _user_id: string }
        Returns: boolean
      }
      can_sole_approve_sector: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      can_write_portfolio_scope: {
        Args: { _scope: string; _user_id: string }
        Returns: boolean
      }
      claim_press_ai_calls: { Args: { _n: number }; Returns: number }
      country_chunks_search: {
        Args: {
          _country_code: string
          _limit?: number
          _query_embedding: string
        }
        Returns: {
          chunk_index: number
          content: string
          distance: number
          id: string
          source_id: string
          source_org: string
          source_title: string
          source_url: string
        }[]
      }
      egov_other_approver_exists: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      enforce_directive_limits: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      event_check_in: { Args: { _token: string }; Returns: Json }
      event_seats_taken: { Args: { _event_id: string }; Returns: number }
      find_story_cluster: {
        Args: { _country: string; _norm_title: string; _since: string }
        Returns: {
          primary_id: string
          similarity: number
          story_key: string
        }[]
      }
      gdpv_has_content: { Args: { _v: string }; Returns: boolean }
      governance_history: {
        Args: { _target_id: string; _target_type: string }
        Returns: {
          action: string
          actor_id: string
          actor_label: string
          created_at: string
          id: string
          metadata: Json
        }[]
      }
      has_country_access: {
        Args: { _country_code: string; _user_id: string }
        Returns: boolean
      }
      has_country_role:
        | {
            Args: {
              _country_code: string
              _roles: Database["public"]["Enums"]["app_role"][]
              _user_id: string
            }
            Returns: boolean
          }
        | {
            Args: {
              _country_code: string
              _role: Database["public"]["Enums"]["app_role"]
              _user_id: string
            }
            Returns: boolean
          }
      has_ministry_access: {
        Args: { _country_code: string; _ministry_id: string; _user_id: string }
        Returns: boolean
      }
      has_ministry_slug_access: {
        Args: {
          _country_code: string
          _ministry_slug: string
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      investment_readiness: {
        Args: {
          p: Omit<
            Database["public"]["Tables"]["investment_projects"]["Row"],
            Database["public"]["Tables"]["investment_projects"]["ComputedFields"]
          >
        }
        Returns: number
      }
      is_admin_or_steward: { Args: { _user_id: string }; Returns: boolean }
      is_indices_steward: { Args: Record<PropertyKey, never>; Returns: boolean }
      kick_directive_runner: {
        Args: { _count?: number; _directive_id: string; _preview?: boolean }
        Returns: undefined
      }
      kick_stalled_directives: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      log_governance: {
        Args: {
          _action: string
          _meta: Json
          _scope: string
          _target_id: string
          _target_type: string
        }
        Returns: undefined
      }
      narrative_priority_counts: {
        Args: { _country_code: string }
        Returns: {
          level: number
          n: number
        }[]
      }
      narrative_priority_level: {
        Args: { _reach: number; _rec: string; _sev: number }
        Returns: number
      }
      narrative_signal_ids_at_priority: {
        Args: { _country_code: string; _levels: number[]; _limit?: number }
        Returns: {
          id: string
        }[]
      }
      narrative_source_raw_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          admin_weight: number
          broken: number
          confirmed: number
          consecutive_failures: number
          country_code: string
          dismissed: number
          feed_id: string
          followed: number
          hits: number
          items: number
          last_item_at: string
          primaries: number
          reach_tier: number
          relevant: number
          scope: string
        }[]
      }
      note_press_offtopic: { Args: { _n: number }; Returns: undefined }
      portfolio_profile_history: {
        Args: { _set_id: string }
        Returns: {
          action: string
          actor_id: string
          actor_label: string
          created_at: string
          id: string
          metadata: Json
        }[]
      }
      purge_stale_signals: {
        Args: { _batch?: number; _max_batches?: number }
        Returns: number
      }
      record_egov_prd_view: {
        Args: { _link_id: string; _user_agent: string; _visitor_hash: string }
        Returns: boolean
      }
      record_investment_share_view: {
        Args: {
          _count: boolean
          _event: string
          _link_id: string
          _referrer: string
          _user_agent: string
          _visitor_hash: string
        }
        Returns: boolean
      }
      register_for_event: {
        Args: {
          _country: string
          _email: string
          _name: string
          _needs: string
          _organisation: string
          _role: string
          _slug: string
        }
        Returns: Json
      }
      replace_country_sectors: {
        Args: { _country_code: string; _rows: Json }
        Returns: number
      }
      replace_ministry_sectors: {
        Args: { _country_code: string; _rows: Json }
        Returns: number
      }
      resolve_egov_api_key: {
        Args: { _key_hash: string }
        Returns: {
          allowed_origins: string[]
          country_code: string
          id: string
          label: string
          prd_id: string
          scopes: string[]
        }[]
      }
      resolve_partner_api_key: {
        Args: { _key_hash: string }
        Returns: {
          allowed_origins: string[]
          countries: string[]
          id: string
          label: string
          partner: string
          scopes: string[]
        }[]
      }
      set_ministry_portfolio: {
        Args: { _ministry_id: string; _primary: string; _secondary: string[] }
        Returns: undefined
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      update_press_scan_settings: {
        Args: {
          _auto_enabled?: boolean
          _clear_pause?: boolean
          _daily_ai_limit?: number
          _per_run_limit?: number
        }
        Returns: {
          auto_enabled: boolean
          daily_ai_limit: number
          id: boolean
          paused_at: string | null
          paused_reason: string | null
          per_run_limit: number
          updated_at: string
          updated_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "press_scan_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      verify_hook_secret: { Args: { _secret: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "admin"
        | "principal"
        | "steward"
        | "advisor"
        | "line_minister"
        | "comms_director"
        | "cabinet_secretary"
        | "data_steward"
        | "country_admin"
        | "sector_minister"
        | "sector_council_chair"
        | "sector_council_member"
        | "delivery_lead"
      scenario_status: "draft" | "shared" | "adopted" | "archived"
      service_request_chamber:
        | "ledger"
        | "portfolio"
        | "scenario"
        | "fdi"
        | "narrative"
        | "cabinet"
        | "persona"
      service_request_channel: "typed" | "pasted" | "voice"
      service_request_status:
        | "draft"
        | "new"
        | "triaged"
        | "in_progress"
        | "review"
        | "ready"
        | "delivered"
        | "accepted"
        | "revising"
        | "closed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "principal",
        "steward",
        "advisor",
        "line_minister",
        "comms_director",
        "cabinet_secretary",
        "data_steward",
        "country_admin",
        "sector_minister",
        "sector_council_chair",
        "sector_council_member",
        "delivery_lead",
      ],
      scenario_status: ["draft", "shared", "adopted", "archived"],
      service_request_chamber: [
        "ledger",
        "portfolio",
        "scenario",
        "fdi",
        "narrative",
        "cabinet",
        "persona",
      ],
      service_request_channel: ["typed", "pasted", "voice"],
      service_request_status: [
        "draft",
        "new",
        "triaged",
        "in_progress",
        "review",
        "ready",
        "delivered",
        "accepted",
        "revising",
        "closed",
      ],
    },
  },
} as const
