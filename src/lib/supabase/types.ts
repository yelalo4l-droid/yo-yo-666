export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      game_sessions: {
        Row: {
          id: string;
          userid: string;
          score: number;
          highest_tile: number;
          moves: number;
          duration: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          userid: string;
          score: number;
          highest_tile: number;
          moves: number;
          duration: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          userid?: string;
          score?: number;
          highest_tile?: number;
          moves?: number;
          duration?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      user_stats: {
        Row: {
          userid: string;
          best_score: number;
          best_tile: number;
          total_games: number;
          total_moves: number;
          total_play_time: number;
          updated_at: string;
        };
        Insert: {
          userid: string;
          best_score?: number;
          best_tile?: number;
          total_games?: number;
          total_moves?: number;
          total_play_time?: number;
          updated_at?: string;
        };
        Update: {
          userid?: string;
          best_score?: number;
          best_tile?: number;
          total_games?: number;
          total_moves?: number;
          total_play_time?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      daily_challenge: {
        Row: {
          challenge_date: string;
          seed: string;
          initial_board: number[];
          created_at: string;
        };
        Insert: {
          challenge_date: string;
          seed: string;
          initial_board: number[];
          created_at?: string;
        };
        Update: {
          challenge_date?: string;
          seed?: string;
          initial_board?: number[];
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
