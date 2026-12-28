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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      contracts: {
        Row: {
          amount: number
          created_at: string
          end_date: string
          file_path: string | null
          id: string
          signed_at: string
          start_date: string
          student_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          end_date: string
          file_path?: string | null
          id?: string
          signed_at: string
          start_date: string
          student_id: string
          title?: string
        }
        Update: {
          amount?: number
          created_at?: string
          end_date?: string
          file_path?: string | null
          id?: string
          signed_at?: string
          start_date?: string
          student_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      grammar_reviews: {
        Row: {
          content: string
          created_at: string
          file_path: string | null
          id: string
          level: string
          link_url: string | null
          position: number
          title: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          file_path?: string | null
          id?: string
          level: string
          link_url?: string | null
          position?: number
          title: string
          topic: string
        }
        Update: {
          content?: string
          created_at?: string
          file_path?: string | null
          id?: string
          level?: string
          link_url?: string | null
          position?: number
          title?: string
          topic?: string
        }
        Relationships: []
      }
      homework: {
        Row: {
          created_at: string
          doc_url: string | null
          done: boolean
          done_at: string | null
          due_date: string
          id: string
          lesson_date: string
          sent_date: string
          student_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_url?: string | null
          done?: boolean
          done_at?: string | null
          due_date: string
          id?: string
          lesson_date: string
          sent_date?: string
          student_id: string
          title: string
        }
        Update: {
          created_at?: string
          doc_url?: string | null
          done?: boolean
          done_at?: string | null
          due_date?: string
          id?: string
          lesson_date?: string
          sent_date?: string
          student_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "homework_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_materials: {
        Row: {
          created_at: string
          file_path: string | null
          id: string
          lesson_id: string
          student_id: string
          title: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_path?: string | null
          id?: string
          lesson_id: string
          student_id: string
          title: string
          url?: string | null
        }
        Update: {
          created_at?: string
          file_path?: string | null
          id?: string
          lesson_id?: string
          student_id?: string
          title?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lesson_materials_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_materials_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_types: {
        Row: {
          id: string
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          position?: number
        }
        Update: {
          id?: string
          name?: string
          position?: number
        }
        Relationships: []
      }
      lessons: {
        Row: {
          created_at: string
          id: string
          lesson_date: string
          lesson_type_id: string | null
          notes: string | null
          start_time: string
          status: Database["public"]["Enums"]["lesson_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lesson_date: string
          lesson_type_id?: string | null
          notes?: string | null
          start_time?: string
          status?: Database["public"]["Enums"]["lesson_status"]
          student_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lesson_date?: string
          lesson_type_id?: string | null
          notes?: string | null
          start_time?: string
          status?: Database["public"]["Enums"]["lesson_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_lesson_type_id_fkey"
            columns: ["lesson_type_id"]
            isOneToOne: false
            referencedRelation: "lesson_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          due_date: string
          id: string
          invoice_path: string | null
          method: Database["public"]["Enums"]["payment_method"]
          paid_at: string | null
          ref_month: string
          status: Database["public"]["Enums"]["payment_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_date: string
          id?: string
          invoice_path?: string | null
          method?: Database["public"]["Enums"]["payment_method"]
          paid_at?: string | null
          ref_month: string
          status?: Database["public"]["Enums"]["payment_status"]
          student_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string
          id?: string
          invoice_path?: string | null
          method?: Database["public"]["Enums"]["payment_method"]
          paid_at?: string | null
          ref_month?: string
          status?: Database["public"]["Enums"]["payment_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      roadmap_grammar_items: {
        Row: {
          created_at: string
          grammar_review_id: string | null
          item_key: string
          position: number
          stage_key: string
          text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          grammar_review_id?: string | null
          item_key: string
          position?: number
          stage_key: string
          text: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          grammar_review_id?: string | null
          item_key?: string
          position?: number
          stage_key?: string
          text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_grammar_items_grammar_review_id_fkey"
            columns: ["grammar_review_id"]
            isOneToOne: false
            referencedRelation: "grammar_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_grammar_overrides: {
        Row: {
          created_at: string
          grammar_review_id: string | null
          item_key: string
          student_id: string
          text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          grammar_review_id?: string | null
          item_key: string
          student_id: string
          text: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          grammar_review_id?: string | null
          item_key?: string
          student_id?: string
          text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_grammar_overrides_grammar_review_id_fkey"
            columns: ["grammar_review_id"]
            isOneToOne: false
            referencedRelation: "grammar_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roadmap_grammar_overrides_item_key_fkey"
            columns: ["item_key"]
            isOneToOne: false
            referencedRelation: "roadmap_grammar_items"
            referencedColumns: ["item_key"]
          },
          {
            foreignKeyName: "roadmap_grammar_overrides_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_progress: {
        Row: {
          done: boolean
          item_key: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          done?: boolean
          item_key: string
          student_id: string
          updated_at?: string
        }
        Update: {
          done?: boolean
          item_key?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_progress_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      roadmap_stage_status: {
        Row: {
          stage_key: string
          status: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          stage_key: string
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          stage_key?: string
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roadmap_stage_status_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_grammar_levels: {
        Row: {
          level: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          level: string
          student_id: string
        }
        Update: {
          level?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_grammar_levels_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          active: boolean
          created_at: string
          email: string
          full_name: string
          id: string
          level: string
          schedule: NonNullable<Json>
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          email: string
          full_name: string
          id?: string
          level?: string
          schedule?: NonNullable<Json>
          user_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          level?: string
          schedule?: NonNullable<Json>
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      word_progress: {
        Row: {
          known_count: number
          last_reviewed: string | null
          streak: number
          student_id: string
          unknown_count: number
          word_id: string
        }
        ComputedFields: never
        Insert: {
          known_count?: number
          last_reviewed?: string | null
          streak?: number
          student_id: string
          unknown_count?: number
          word_id: string
        }
        Update: {
          known_count?: number
          last_reviewed?: string | null
          streak?: number
          student_id?: string
          unknown_count?: number
          word_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "word_progress_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "word_progress_word_id_fkey"
            columns: ["word_id"]
            isOneToOne: true
            referencedRelation: "words"
            referencedColumns: ["id"]
          },
        ]
      }
      words: {
        Row: {
          created_at: string
          id: string
          lesson_date: string
          lesson_id: string | null
          student_id: string
          translation: string
          word: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lesson_date: string
          lesson_id?: string | null
          student_id: string
          translation: string
          word: string
        }
        Update: {
          created_at?: string
          id?: string
          lesson_date?: string
          lesson_id?: string | null
          student_id?: string
          translation?: string
          word?: string
        }
        Relationships: [
          {
            foreignKeyName: "words_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "words_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_student_id: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      set_homework_done: {
        Args: { _done: boolean; _id: string }
        Returns: undefined
      }
      set_roadmap_item: {
        Args: { _done: boolean; _item_key: string; _student_id: string }
        Returns: undefined
      }
      set_roadmap_stage: {
        Args: { _stage_key: string; _status: string; _student_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "student"
      lesson_status: "agendada" | "dada" | "falta" | "remarcada"
      payment_method: "pix" | "cartao" | "boleto" | "transferencia"
      payment_status: "pago" | "pendente"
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
      app_role: ["admin", "student"],
      lesson_status: ["agendada", "dada", "falta", "remarcada"],
      payment_method: ["pix", "cartao", "boleto", "transferencia"],
      payment_status: ["pago", "pendente"],
    },
  },
} as const
