export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          type: 'income' | 'expense'
          color: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type: 'income' | 'expense'
          color?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: 'income' | 'expense'
          color?: string
          created_at?: string
        }
      }
      records: {
        Row: {
          id: string
          user_id: string
          date: string
          type: 'income' | 'expense' | 'credit' | 'debit'
          category_id: string | null
          amount: number
          description: string
          payment_mode: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'cheque'
          attachment_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          type: 'income' | 'expense' | 'credit' | 'debit'
          category_id?: string | null
          amount: number
          description: string
          payment_mode: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'cheque'
          attachment_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          type?: 'income' | 'expense' | 'credit' | 'debit'
          category_id?: string | null
          amount?: number
          description?: string
          payment_mode?: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'cheque'
          attachment_url?: string | null
          created_at?: string
          updated_at?: string
        }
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
