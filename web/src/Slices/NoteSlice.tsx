import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { supabase } from "../supabaseClient";
import { Note } from "../Interface/Types";

const LOCAL_NOTES_KEY = "zentask_local_notes";

export const loadLocalNotes = (): Note[] => {
  try {
    const raw = localStorage.getItem(LOCAL_NOTES_KEY);
    return raw ? (JSON.parse(raw) as Note[]) : [];
  } catch {
    return [];
  }
};

const saveLocalNotes = (notes: Note[]) => {
  try {
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(notes));
  } catch (err) {
    console.warn("Unable to save notes locally:", err);
  }
};

interface NoteState {
  notes: Note[];
}

interface NoteUpdate {
  id: string;
  updates: Partial<Omit<Note, "id" | "created_at">>;
}

interface pinNote {
  id: `${string}-${string}-${string}-${string}-${string}`;
  pin: boolean;
}

const initialState: NoteState = {
  notes: loadLocalNotes(),
};

export const insertNoteInDB = createAsyncThunk(
  "notes/insertNotes",
  async (note: Note, { rejectWithValue }) => {
    if (!note) {
      return rejectWithValue("Nothing to insert.");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session || !note.uuid || note.uuid === "guest") {
      return [{ ...note, uuid: note.uuid || "guest" }];
    }

    const { data, error } = await supabase.from("Notes").insert(note).select();
    if (error) {
      return rejectWithValue(error.message);
    }
    return data as Note[];
  }
);

export const updateNoteInDB = createAsyncThunk(
  "notes/updateNoteInDB",
  async (noteUpdate: NoteUpdate, { getState, rejectWithValue }) => {
    const { id, updates } = noteUpdate;
    if (!id || !updates) {
      return rejectWithValue("Invalid Note update data");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      const state = getState() as { note: NoteState };
      const existing = state.note.notes.find((n) => n.id === id);
      if (!existing) {
        return rejectWithValue("Note not found locally.");
      }
      return [{ ...existing, ...updates } as Note];
    }

    const { data, error } = await supabase
      .from("Notes")
      .update(updates)
      .eq("id", id)
      .select();
    if (error) {
      return rejectWithValue(error.message);
    }

    return data as Note[];
  }
);

export const pinNoteInDB = createAsyncThunk(
  "notes/pinNoteInDB",
  async ({ id, pin }: pinNote, { getState, rejectWithValue }) => {
    if (!id) {
      return rejectWithValue("No note id provided.");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      const state = getState() as { note: NoteState };
      const existing = state.note.notes.find((n) => n.id === id);
      if (!existing) {
        return rejectWithValue("Note not found locally.");
      }
      return [{ ...existing, Pinned: pin } as Note];
    }

    const { data, error } = await supabase
      .from("Notes")
      .update({ Pinned: pin })
      .eq("id", id)
      .select();
    if (error) {
      return rejectWithValue(error.message);
    }
    return data as Note[];
  }
);

export const deleteNoteInDB = createAsyncThunk(
  "notes/deleteNoteInDB",
  async (
    id: `${string}-${string}-${string}-${string}-${string}`,
    { getState, rejectWithValue }
  ) => {
    if (!id) {
      return rejectWithValue("No note id provided.");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      const state = getState() as { note: NoteState };
      const existing = state.note.notes.find((n) => n.id === id);
      return existing ? [existing] : [{ id } as Note];
    }

    const { data, error } = await supabase
      .from("Notes")
      .delete()
      .eq("id", id)
      .select();
    if (error) {
      return rejectWithValue(error.message);
    }
    return data as Note[];
  }
);

const noteSlice = createSlice({
  name: "note",
  initialState,
  reducers: {
    addNote: (state, action: PayloadAction<Note>) => {
      state.notes.push(action.payload);
      saveLocalNotes(state.notes);
    },
    setNotes: (state, action: PayloadAction<Note[]>) => {
      state.notes = action.payload;
    },
    updateNote: (state, action: PayloadAction<Note>) => {
      const updatedNote = action.payload;
      state.notes = state.notes.map((note) =>
        note.id === updatedNote.id ? updatedNote : note
      );
      saveLocalNotes(state.notes);
    },
    deleteNote: (state, action: PayloadAction<string>) => {
      state.notes = state.notes.filter((note) => note.id !== action.payload);
      saveLocalNotes(state.notes);
    },
    pinNote: (state, action: PayloadAction<string>) => {
      state.notes = state.notes.map((note) =>
        note.id === action.payload ? { ...note, Pinned: !note.Pinned } : note
      );
      saveLocalNotes(state.notes);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(insertNoteInDB.fulfilled, (state, action) => {
        const notes = action.payload;
        if (Array.isArray(notes)) {
          state.notes = [...notes, ...state.notes];
          saveLocalNotes(state.notes);
        }
      })
      .addCase(insertNoteInDB.rejected, (_state, action) => {
        console.error("Error inserting note:", action.payload);
      })
      .addCase(updateNoteInDB.fulfilled, (state, action) => {
        if (action.payload && Array.isArray(action.payload)) {
          const updatedNote = action.payload[0] as Note;
          if (updatedNote) {
            const index = state.notes.findIndex(
              (note) => note.id === updatedNote.id
            );
            if (index !== -1) {
              state.notes[index] = { ...state.notes[index], ...updatedNote };
              saveLocalNotes(state.notes);
            }
          }
        }
      })
      .addCase(updateNoteInDB.rejected, (_state, action) => {
        console.error("Error updating note:", action.payload);
      })
      .addCase(deleteNoteInDB.fulfilled, (state, action) => {
        if (action.payload && Array.isArray(action.payload)) {
          const deletedNoteId = (action.payload[0] as Note)?.id;
          if (deletedNoteId) {
            state.notes = state.notes.filter(
              (note) => note.id !== deletedNoteId
            );
            saveLocalNotes(state.notes);
          }
        }
      })
      .addCase(deleteNoteInDB.rejected, (_state, action) => {
        console.error("Error deleting note:", action.payload);
      })
      .addCase(pinNoteInDB.fulfilled, (state, action) => {
        if (action.payload && Array.isArray(action.payload)) {
          const updatedNote = action.payload[0] as Note;
          if (updatedNote) {
            const index = state.notes.findIndex(
              (note) => note.id === updatedNote.id
            );
            if (index !== -1) {
              state.notes[index] = updatedNote;
              saveLocalNotes(state.notes);
            }
          }
        }
      })
      .addCase(pinNoteInDB.rejected, (_state, action) => {
        console.error("Error pinning note:", action.payload);
      });
  },
});

export const { addNote, setNotes, updateNote, deleteNote, pinNote } =
  noteSlice.actions;
export default noteSlice.reducer;
