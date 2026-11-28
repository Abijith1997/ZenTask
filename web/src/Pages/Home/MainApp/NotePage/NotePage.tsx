import { InstantNote } from "@/Pages/Display/Note/InstantNote";
import { NoteList } from "@/Pages/Display/Note/NoteList";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { PinnedNotes } from "./PinnedNotes";
import { Note } from "@/Interface/Types";
import { RootState } from "@/Store";
import { IconNote, IconPlus } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { FloatingContainer } from "../CreateNew/Floating";
import { SwissBadge, SwissCard } from "@shared";

export const NotePage = () => {
  const [localNotes, setLocalNotes] = useState<Note[]>([]);
  const [pinnedNotes, setPinnedNotes] = useState<Note[]>([]);
  const [clicked, setClicked] = useState(false);
  const noteList = useSelector((state: RootState) => state.note.notes);

  useEffect(() => {
    setLocalNotes(noteList.filter((note) => !note.Pinned));
    setPinnedNotes(noteList.filter((note) => note.Pinned));
  }, [noteList]);

  return (
    <div className="note-page flex flex-col items-stretch justify-start box-border flex-1 min-w-0 w-full p-4 sm:p-10 gap-6">
      {/* Header & Note-only Action Bar */}
      <div className="w-full flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E7EB] pb-6">
        <div>
          <p className="eyebrow !text-xs mb-2">Focused View</p>
          <h1 className="text-3xl sm:text-5xl font-light tracking-[-0.01em] text-[#000000]">
            Notes
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SwissBadge
            tone="paper"
            label={`${noteList.length} ${noteList.length === 1 ? "Note" : "Notes"} · ${pinnedNotes.length} Pinned`}
          />
          <Button
            variant="default"
            onClick={() => setClicked(true)}
            className="hidden sm:inline-flex"
          >
            <IconNote size={16} stroke={1.5} />
            <span>New Note</span>
          </Button>
        </div>
      </div>

      <SwissCard variant="rule" className="pt-6 space-y-8 w-full">
        <InstantNote />
        {pinnedNotes.length > 0 && <PinnedNotes pinnedNotes={pinnedNotes} />}
        <NoteList localNotes={localNotes} />
      </SwissCard>

      {/* Mobile Floating New Note Button */}
      <div className="fixed sm:hidden bottom-5 right-6 z-50">
        <Button
          aria-label="Add new note"
          className="rounded-none bg-[#000000] text-[#FFFFFF] hover:bg-[#1F2937] border border-[#000000] !h-[3.5rem] w-[3.5rem]"
          onClick={() => setClicked(true)}
        >
          <IconPlus size={20} />
        </Button>
      </div>

      {clicked && (
        <FloatingContainer
          clicked={clicked}
          setClicked={setClicked}
          selectedItem="newNote"
        />
      )}
    </div>
  );
};
