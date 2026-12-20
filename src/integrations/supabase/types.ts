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
      academy_answers: {
        Row: {
          field_key: string
          unit_id: string
          updated_at: string
          user_id: string
          value: string
        }
        ComputedFields: never
        Insert: {
          field_key: string
          unit_id: string
          updated_at?: string
          user_id: string
          value?: string
        }
        Update: {
          field_key?: string
          unit_id?: string
          updated_at?: string
          user_id?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_answers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "academy_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      academy_certificates: {
        Row: {
          competencies: string[]
          course_title: string
          document_type: string
          ends_on: string
          folio: string
          full_name: string
          hours: number
          issued_at: string
          issued_by: string
          modality: string
          program_id: string
          revoked_at: string | null
          starts_on: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          competencies: string[]
          course_title: string
          document_type: string
          ends_on: string
          folio: string
          full_name: string
          hours: number
          issued_at?: string
          issued_by: string
          modality: string
          program_id: string
          revoked_at?: string | null
          starts_on: string
          student_id: string
        }
        Update: {
          competencies?: string[]
          course_title?: string
          document_type?: string
          ends_on?: string
          folio?: string
          full_name?: string
          hours?: number
          issued_at?: string
          issued_by?: string
          modality?: string
          program_id?: string
          revoked_at?: string | null
          starts_on?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_certificates_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "academy_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_certificates_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "academy_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      academy_class_access: {
        Row: {
          lesson: number
          program_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          lesson: number
          program_id: string
          student_id: string
        }
        Update: {
          lesson?: number
          program_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_class_access_student_id_program_id_fkey"
            columns: ["student_id", "program_id"]
            isOneToOne: false
            referencedRelation: "academy_enrollments"
            referencedColumns: ["student_id", "program_id"]
          },
        ]
      }
      academy_coach_reports: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          lesson: number | null
          program_id: string
          prompt: string | null
          report: Json | null
          student_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson?: number | null
          program_id: string
          prompt?: string | null
          report?: Json | null
          student_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson?: number | null
          program_id?: string
          prompt?: string | null
          report?: Json | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_coach_reports_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "academy_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_coach_reports_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "academy_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      academy_enrollments: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          modality: string
          program_id: string
          starts_at: string
          status: Database["public"]["Enums"]["academy_enrollment_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          modality?: string
          program_id: string
          starts_at?: string
          status?: Database["public"]["Enums"]["academy_enrollment_status"]
          student_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          modality?: string
          program_id?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["academy_enrollment_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_enrollments_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "academy_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_enrollments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "academy_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      academy_instructor_assignments: {
        Row: {
          created_at: string
          enrollment_id: string
          instructor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enrollment_id: string
          instructor_id: string
        }
        Update: {
          created_at?: string
          enrollment_id?: string
          instructor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_instructor_assignments_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "academy_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_instructor_assignments_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "academy_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      academy_lab_activity: {
        Row: {
          favorite: boolean
          program_id: string
          reflection: string
          student_id: string
          video_id: string
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          favorite?: boolean
          program_id: string
          reflection?: string
          student_id: string
          video_id: string
          viewed_at?: string | null
        }
        Update: {
          favorite?: boolean
          program_id?: string
          reflection?: string
          student_id?: string
          video_id?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_lab_activity_program_id_video_id_fkey"
            columns: ["program_id", "video_id"]
            isOneToOne: false
            referencedRelation: "academy_lab_videos"
            referencedColumns: ["program_id", "id"]
          },
          {
            foreignKeyName: "academy_lab_activity_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "academy_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      academy_lab_categories: {
        Row: {
          id: string
          name: string
          program_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          program_id: string
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          program_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "academy_lab_categories_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "academy_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lab_videos: {
        Row: {
          category_ids: string[]
          classification: string
          description: string
          end_seconds: number | null
          featured: boolean
          id: string
          observation: string
          program_id: string
          published: boolean
          question: string
          sort_order: number
          start_seconds: number | null
          thumbnail: string
          title: string
          youtube_id: string
        }
        ComputedFields: never
        Insert: {
          category_ids?: string[]
          classification?: string
          description?: string
          end_seconds?: number | null
          featured?: boolean
          id?: string
          observation?: string
          program_id: string
          published?: boolean
          question?: string
          sort_order?: number
          start_seconds?: number | null
          thumbnail?: string
          title: string
          youtube_id: string
        }
        Update: {
          category_ids?: string[]
          classification?: string
          description?: string
          end_seconds?: number | null
          featured?: boolean
          id?: string
          observation?: string
          program_id?: string
          published?: boolean
          question?: string
          sort_order?: number
          start_seconds?: number | null
          thumbnail?: string
          title?: string
          youtube_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_lab_videos_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "academy_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_practice_attempts: {
        Row: {
          duration_seconds: number | null
          feedback: string | null
          graded_at: string | null
          id: string
          program_id: string
          question_id: number
          revealed_at: string
          scores: number[] | null
          student_id: string
          submitted_at: string | null
        }
        ComputedFields: never
        Insert: {
          duration_seconds?: number | null
          feedback?: string | null
          graded_at?: string | null
          id?: string
          program_id: string
          question_id: number
          revealed_at?: string
          scores?: number[] | null
          student_id: string
          submitted_at?: string | null
        }
        Update: {
          duration_seconds?: number | null
          feedback?: string | null
          graded_at?: string | null
          id?: string
          program_id?: string
          question_id?: number
          revealed_at?: string
          scores?: number[] | null
          student_id?: string
          submitted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_practice_attempts_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "academy_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_practice_attempts_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "academy_practice_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_practice_attempts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "academy_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      academy_practice_questions: {
        Row: {
          category: string
          difficulty: number
          id: number
          lesson: number
          prompt: string
        }
        ComputedFields: never
        Insert: {
          category: string
          difficulty: number
          id?: never
          lesson: number
          prompt: string
        }
        Update: {
          category?: string
          difficulty?: number
          id?: never
          lesson?: number
          prompt?: string
        }
        Relationships: []
      }
      academy_profiles: {
        Row: {
          created_at: string
          full_name: string
          preferred_name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          preferred_name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string
          preferred_name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      academy_programs: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          slug: string
          title: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          slug?: string
          title?: string
        }
        Relationships: []
      }
      academy_question_edits: {
        Row: {
          field_key: string
          hidden: boolean
          label: string
          program_id: string
          response_type: string
          source_version: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          field_key: string
          hidden?: boolean
          label: string
          program_id: string
          response_type: string
          source_version: string
          unit_id: string
        }
        Update: {
          field_key?: string
          hidden?: boolean
          label?: string
          program_id?: string
          response_type?: string
          source_version?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_question_edits_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "academy_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_reading_edits: {
        Row: {
          block_index: number
          body: string
          program_id: string
          source_version: string
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          block_index: number
          body: string
          program_id: string
          source_version: string
          unit_id: string
        }
        Update: {
          block_index?: number
          body?: string
          program_id?: string
          source_version?: string
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_reading_edits_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "academy_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_user_roles: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["academy_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: Database["public"]["Enums"]["academy_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          role?: Database["public"]["Enums"]["academy_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "academy_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      academy_admin_answers: {
        Args: { target_program: string; target_user: string }
        Returns: {
          field_key: string
          unit_id: string
          updated_at: string
          value: string
        }[]
      }
      academy_admin_applicants: {
        Args: { target_program: string }
        Returns: {
          confirmed: boolean
          email: string
          full_name: string
          id: string
          registered_at: string
          status: string
        }[]
      }
      academy_admin_issue_certificate: {
        Args: {
          course: string
          end_date: string
          kind: string
          skills: string[]
          start_date: string
          target_program: string
          target_user: string
          total_hours: number
        }
        Returns: string
      }
      academy_admin_lab_review: {
        Args: { target_program: string; target_student: string }
        Returns: {
          favorite: boolean
          reflection: string
          title: string
          video_id: string
          viewed_at: string
        }[]
      }
      academy_admin_lessons: {
        Args: {
          lessons?: number[]
          target_program: string
          target_user: string
        }
        Returns: number[]
      }
      academy_admin_revoke_certificate: {
        Args: { target_folio: string }
        Returns: undefined
      }
      academy_admin_set_access: {
        Args: { decision: string; target_program: string; target_user: string }
        Returns: undefined
      }
      academy_admin_set_modality: {
        Args: {
          new_modality: string
          target_program: string
          target_user: string
        }
        Returns: undefined
      }
      academy_admin_student_extras: {
        Args: { target_program: string; target_user: string }
        Returns: Json
      }
      academy_admin_write_question: {
        Args: {
          question_hidden: boolean
          question_label: string
          question_type: string
          reset_question: boolean
          target_key: string
          target_program: string
          target_source: string
          target_unit: string
        }
        Returns: undefined
      }
      academy_admin_write_reading: {
        Args: {
          new_body: string
          reset_block: boolean
          target_block: number
          target_program: string
          target_source: string
          target_unit: string
        }
        Returns: undefined
      }
      academy_can_access_program: {
        Args: { target_program: string }
        Returns: boolean
      }
      academy_can_view_enrollment: {
        Args: { target_id: string }
        Returns: boolean
      }
      academy_can_view_student: {
        Args: { target_user: string }
        Returns: boolean
      }
      academy_coach_complete: {
        Args: { payload: Json; target_report: string }
        Returns: undefined
      }
      academy_coach_history: {
        Args: { target_program: string }
        Returns: {
          completed_at: string
          id: string
          lesson: number
          prompt: string
          report: Json
        }[]
      }
      academy_coach_release: {
        Args: { target_report: string }
        Returns: undefined
      }
      academy_coach_reserve: {
        Args: {
          target_lesson: number
          target_program: string
          target_prompt: string
        }
        Returns: string
      }
      academy_coach_status: {
        Args: { target_program: string }
        Returns: {
          monthly_limit: number
          resets_at: string
          used: number
        }[]
      }
      academy_has_active_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      academy_is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      academy_lab_catalog: {
        Args: { admin_view?: boolean; target_program: string }
        Returns: Json
      }
      academy_lab_instructor: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      academy_lab_student: {
        Args: { target_program: string }
        Returns: boolean
      }
      academy_lab_write: {
        Args: { payload: Json; target_program: string }
        Returns: Json
      }
      academy_my_certificates: {
        Args: { target_program: string }
        Returns: {
          competencies: string[]
          course_title: string
          document_type: string
          ends_on: string
          folio: string
          full_name: string
          hours: number
          issued_at: string
          modality: string
          starts_on: string
        }[]
      }
      academy_my_lessons: {
        Args: { target_program: string }
        Returns: number[]
      }
      academy_practice_draw: {
        Args: {
          category_choice: string
          difficulty_choice: number
          target_lesson: number
          target_program: string
        }
        Returns: {
          category: string
          difficulty: number
          id: string
          prompt: string
        }[]
      }
      academy_practice_grade: {
        Args: {
          notes: string
          ratings: number[]
          target_attempt: string
          target_program: string
        }
        Returns: undefined
      }
      academy_practice_history: {
        Args: { target_lesson?: number; target_program: string }
        Returns: {
          category: string
          difficulty: number
          duration_seconds: number
          feedback: string
          full_name: string
          graded_at: string
          id: string
          lesson: number
          prompt: string
          scores: number[]
          student_id: string
          submitted_at: string
        }[]
      }
      academy_practice_submit: {
        Args: {
          seconds: number
          target_attempt: string
          target_program: string
        }
        Returns: undefined
      }
      academy_read_question_edits: {
        Args: { target_program: string; target_source: string }
        Returns: {
          field_key: string
          hidden: boolean
          label: string
          program_id: string
          response_type: string
          source_version: string
          unit_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "academy_question_edits"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      academy_recording_access: {
        Args: { object_name: string; writing: boolean }
        Returns: boolean
      }
      academy_verify_certificate: {
        Args: { target_folio: string }
        Returns: {
          competencies: string[]
          course_title: string
          document_type: string
          ends_on: string
          folio: string
          full_name: string
          hours: number
          issued_at: string
          modality: string
          revoked: boolean
          starts_on: string
        }[]
      }
    }
    Enums: {
      academy_enrollment_status: "active" | "suspended" | "revoked"
      academy_role: "admin" | "instructor" | "student"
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
      academy_enrollment_status: ["active", "suspended", "revoked"],
      academy_role: ["admin", "instructor", "student"],
    },
  },
} as const
