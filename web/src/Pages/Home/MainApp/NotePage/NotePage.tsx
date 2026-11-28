import { InstantNote } from "@/Pages/Display/Note/InstantNote";
import { NoteList } from "@/Pages/Display/Note/NoteList";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { PinnedNotes } from "./PinnedNotes";
import { Note } from "@/Interface/Types";
import { RootState } from "@/Store";

export const NotePage = () => {
  const [localNotes, setLocalNotes] = useState<Note[]>([]);
  const [pinnedNotes, setPinnedNotes] = useState<Note[]>([]);
  const noteList = useSelector((state: RootState) => state.note.notes);

  useEffect(() => {
    const filteredNotes = noteList.filter((note) => !note.Pinned);
    setLocalNotes(filteredNotes);
  }, [noteList]);

  useEffect(() => {
    const filteredNotes = noteList.filter((note) => note.Pinned);
    setPinnedNotes(filteredNotes);
  }, [localNotes]);

  return (
    <div className="note-page flex flex-col items-start justify-start box-border flex-1 min-w-0 w-full p-4 sm:p-10">
      <InstantNote />
      <PinnedNotes pinnedNotes={pinnedNotes} />
      <NoteList localNotes={localNotes} />
    </div>
  );
};
