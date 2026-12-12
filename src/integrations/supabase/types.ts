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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      demo_study_access: {
        Row: {
          expires_at: string
          student_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string
          student_id: string
          token_hash: string
        }
        Update: {
          expires_at?: string
          student_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "demo_study_access_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      session_rewards: {
        Row: {
          created_at: string
          experience: number
          points: number
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          experience: number
          points: number
          session_id: string
        }
        Update: {
          created_at?: string
          experience?: number
          points?: number
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_rewards_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "study_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      student_profiles: {
        Row: {
          clerk_user_id: string
          created_at: string
          display_name: string
          id: string
          personal_goal: string
          selected_skin: string
        }
        ComputedFields: never
        Insert: {
          clerk_user_id: string
          created_at?: string
          display_name?: string
          id?: string
          personal_goal?: string
          selected_skin?: string
        }
        Update: {
          clerk_user_id?: string
          created_at?: string
          display_name?: string
          id?: string
          personal_goal?: string
          selected_skin?: string
        }
        Relationships: []
      }
      student_skins: {
        Row: {
          skin_id: string
          student_id: string
          unlocked_at: string
        }
        ComputedFields: never
        Insert: {
          skin_id: string
          student_id: string
          unlocked_at?: string
        }
        Update: {
          skin_id?: string
          student_id?: string
          unlocked_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_skins_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      study_sessions: {
        Row: {
          actual_minutes: number | null
          answers: string | null
          created_at: string
          duration_minutes: number
          elapsed_seconds: number
          evidence_path: string | null
          finished_at: string | null
          focus_lock_until: string | null
          fulfillment: boolean | null
          id: string
          material_path: string | null
          method: string
          objective: string
          recommendation: string | null
          rescue_mode: boolean | null
          running_since: string | null
          started_at: string
          status: string
          student_id: string
          subject: string
          topic: string
          verification_attempt: string | null
          verification_error: string | null
          verification_message: string | null
          verification_started_at: string | null
        }
        ComputedFields: never
        Insert: {
          actual_minutes?: number | null
          answers?: string | null
          created_at?: string
          duration_minutes: number
          elapsed_seconds?: number
          evidence_path?: string | null
          finished_at?: string | null
          focus_lock_until?: string | null
          fulfillment?: boolean | null
          id?: string
          material_path?: string | null
          method: string
          objective: string
          recommendation?: string | null
          rescue_mode?: boolean | null
          running_since?: string | null
          started_at?: string
          status?: string
          student_id: string
          subject?: string
          topic: string
          verification_attempt?: string | null
          verification_error?: string | null
          verification_message?: string | null
          verification_started_at?: string | null
        }
        Update: {
          actual_minutes?: number | null
          answers?: string | null
          created_at?: string
          duration_minutes?: number
          elapsed_seconds?: number
          evidence_path?: string | null
          finished_at?: string | null
          focus_lock_until?: string | null
          fulfillment?: boolean | null
          id?: string
          material_path?: string | null
          method?: string
          objective?: string
          recommendation?: string | null
          rescue_mode?: boolean | null
          running_since?: string | null
          started_at?: string
          status?: string
          student_id?: string
          subject?: string
          topic?: string
          verification_attempt?: string | null
          verification_error?: string | null
          verification_message?: string | null
          verification_started_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "study_sessions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      study_tasks: {
        Row: {
          completed: boolean
          created_at: string
          due_date: string | null
          id: string
          priority: string
          student_id: string
          subject: string
          title: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          due_date?: string | null
          id?: string
          priority?: string
          student_id: string
          subject?: string
          title: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          due_date?: string | null
          id?: string
          priority?: string
          student_id?: string
          subject?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_tasks_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "student_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      dioli_claim_verification: {
        Args: { p_attempt: string; p_session: string; p_student: string }
        Returns: boolean
      }
      dioli_complete_verification: {
        Args: {
          p_attempt: string
          p_experience: number
          p_fulfillment: boolean
          p_points: number
          p_recommendation: string
          p_rescue: boolean
          p_session: string
          p_student: string
        }
        Returns: boolean
      }
      dioli_finish_session: {
        Args: {
          p_answers: string
          p_evidence: string
          p_session: string
          p_student: string
        }
        Returns: undefined
      }
      dioli_study_progress: { Args: { p_student: string }; Returns: Json }
      dioli_timer_action: {
        Args: { p_action: string; p_session: string; p_student: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
