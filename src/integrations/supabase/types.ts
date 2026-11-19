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
      academy_enrollments: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          program_id: string
          starts_at: string
          status: Database["public"]["Enums"]["academy_enrollment_status"]
          student_id: string
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          program_id: string
          starts_at?: string
          status?: Database["public"]["Enums"]["academy_enrollment_status"]
          student_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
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
      academy_profiles: {
        Row: {
          created_at: string
          full_name: string
          preferred_name: string | null
          user_id: string
        }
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
      academy_user_roles: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["academy_role"]
          user_id: string
        }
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
      academy_has_active_access: { Args: never; Returns: boolean }
      academy_is_admin: { Args: never; Returns: boolean }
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
