// frontend/src/types/Note.ts
export interface Note {
    id: number;
    title: string;
    content: string;
    user_id: number;
    created_at?: string;
    updated_at?: string;
}