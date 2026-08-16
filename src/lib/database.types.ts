export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      stickers: {
        Row: {
          id: string;
          user_id: string;
          number: number;
          phrase: string | null;
          note: string | null;
          has_duplicate: boolean;
          duplicate_count: number;
          photo_path: string | null;
          acquired_on: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          number: number;
          phrase?: string | null;
          note?: string | null;
          has_duplicate?: boolean;
          duplicate_count?: number;
          photo_path?: string | null;
          acquired_on?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          number?: number;
          phrase?: string | null;
          note?: string | null;
          has_duplicate?: boolean;
          duplicate_count?: number;
          photo_path?: string | null;
          acquired_on?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type Sticker = Database["public"]["Tables"]["stickers"]["Row"];
