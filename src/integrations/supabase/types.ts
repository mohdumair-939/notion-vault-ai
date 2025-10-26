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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      badges: {
        Row: {
          badge_description: string | null
          badge_name: string
          badge_type: string
          date_earned: string | null
          id: string
          user_id: string | null
        }
        Insert: {
          badge_description?: string | null
          badge_name: string
          badge_type: string
          date_earned?: string | null
          id?: string
          user_id?: string | null
        }
        Update: {
          badge_description?: string | null
          badge_name?: string
          badge_type?: string
          date_earned?: string | null
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      idea_validations: {
        Row: {
          comments: string | null
          created_at: string | null
          differentiation: number | null
          id: string
          idea_id: string | null
          market_size: number | null
          revenue_potential: number | null
          scalability: number | null
          user_id: string | null
        }
        Insert: {
          comments?: string | null
          created_at?: string | null
          differentiation?: number | null
          id?: string
          idea_id?: string | null
          market_size?: number | null
          revenue_potential?: number | null
          scalability?: number | null
          user_id?: string | null
        }
        Update: {
          comments?: string | null
          created_at?: string | null
          differentiation?: number | null
          id?: string
          idea_id?: string | null
          market_size?: number | null
          revenue_potential?: number | null
          scalability?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "idea_validations_idea_id_fkey"
            columns: ["idea_id"]
            isOneToOne: false
            referencedRelation: "ideas"
            referencedColumns: ["id"]
          },
        ]
      }
      ideas: {
        Row: {
          aggregate_score: number | null
          aggregated_differentiation: number | null
          aggregated_market_size: number | null
          aggregated_revenue_potential: number | null
          aggregated_scalability: number | null
          ai_competitors: Json | null
          ai_differentiation: string | null
          ai_loopholes: string | null
          ai_market_size: string | null
          ai_overall_score: number | null
          ai_revenue_potential: string | null
          ai_scalability: string | null
          ai_summary: string | null
          created_at: string | null
          created_by: string | null
          description: string
          id: string
          industry: string | null
          is_bookmarked: boolean | null
          problem: string | null
          revenue_model: string | null
          solution: string | null
          target_audience: string | null
          title: string
          updated_at: string | null
          validation_count: number | null
        }
        Insert: {
          aggregate_score?: number | null
          aggregated_differentiation?: number | null
          aggregated_market_size?: number | null
          aggregated_revenue_potential?: number | null
          aggregated_scalability?: number | null
          ai_competitors?: Json | null
          ai_differentiation?: string | null
          ai_loopholes?: string | null
          ai_market_size?: string | null
          ai_overall_score?: number | null
          ai_revenue_potential?: string | null
          ai_scalability?: string | null
          ai_summary?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          id?: string
          industry?: string | null
          is_bookmarked?: boolean | null
          problem?: string | null
          revenue_model?: string | null
          solution?: string | null
          target_audience?: string | null
          title: string
          updated_at?: string | null
          validation_count?: number | null
        }
        Update: {
          aggregate_score?: number | null
          aggregated_differentiation?: number | null
          aggregated_market_size?: number | null
          aggregated_revenue_potential?: number | null
          aggregated_scalability?: number | null
          ai_competitors?: Json | null
          ai_differentiation?: string | null
          ai_loopholes?: string | null
          ai_market_size?: string | null
          ai_overall_score?: number | null
          ai_revenue_potential?: string | null
          ai_scalability?: string | null
          ai_summary?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          id?: string
          industry?: string | null
          is_bookmarked?: boolean | null
          problem?: string | null
          revenue_model?: string | null
          solution?: string | null
          target_audience?: string | null
          title?: string
          updated_at?: string | null
          validation_count?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
          name: string | null
          role: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          id: string
          name?: string | null
          role?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
          name?: string | null
          role?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
