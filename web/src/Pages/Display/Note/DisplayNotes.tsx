import {
  IconCircleX,
  IconPalette,
  IconPencil,
  IconPin,
  IconPinFilled,
  IconTrash,
} from "@tabler/icons-react";
import DOMPurify from "dompurify";
import { useState, useRef, useEffect } from "react";
import { useDispatch } from "react-redux";
import { deleteNoteFunction, pinNoteFunction } from "./NoteFunctions";
import { FloatingContainer } from "@/Pages/Home/MainApp/CreateNew/Floating";
import { updateNoteInDB } from "@/Slices/NoteSlice";
import { AppDispatch } from "@/Store";
import { DisplayNote } from "@/Interface/Types";
import {
  getNoteColorToken,
  NoteColorKey,
  noteColorTokens,
  SwissCard,
} from "@shared";

const SWATCH_KEYS: NoteColorKey[] = ["default", "yellow", "red", "green", "blue"];

export const DisplayNotes = ({ note, content, image }: DisplayNote) => {
  const dispatch = useDispatch<AppDispatch>();
  const [changingColor, setChangingColor] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [dbColor, setDBColor] = useState<string>(note?.color || "default");
  const bottomToolbar = useRef<HTMLDivElement | null>(null);
  const editButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setDBColor(note?.color || "default");
  }, [note?.color]);

  const palette = getNoteColorToken(dbColor);

  const handleEdit = (e: React.MouseEvent) => {
    if (bottomToolbar.current?.contains(e.target as Node)) {
      if (editButton.current?.contains(e.target as Node)) {
        setIsEditing(true);
      }
      return;
    }
    setIsEditing(true);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNoteFunction(note.id, dispatch);
  };

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    pinNoteFunction(note.id, dispatch, !note.Pinned);
  };

  const selectColor = async (
    e: React.MouseEvent<HTMLButtonElement>,
    nextColor: NoteColorKey
  ) => {
    e.stopPropagation();
    setChangingColor(false);
    setDBColor(nextColor);
    try {
      await dispatch(
        updateNoteInDB({ id: note.id, updates: { color: nextColor } })
      ).unwrap();
    } catch (error) {
      console.error("Failed to update note color:", error);
    }
  };

  return (
    <>
      <SwissCard
        variant="rule"
        backgroundColor={palette.bg}
        topRuleColor={palette.topRule}
        ariaLabel={`Open note ${note?.Title || "Untitled Note"}`}
        onPress={() => setIsEditing(true)}
        className="display-note mb-6 px-4 pb-12 w-full max-w-[340px] relative break-inside-avoid flex flex-col gap-2 border-b border-[#E5E7EB]"
      >
        {image && (
          <img
            className="w-full max-h-44 object-cover mb-2 border border-[#E5E7EB]"
            src={image}
            alt={note?.Title || "Note attachment"}
          />
        )}

        <h3 className="font-normal text-lg leading-snug text-[#000000] break-words">
          {note?.Title || "Untitled Note"}
        </h3>

        <div
          className="text-sm text-[#4B5563] leading-relaxed break-words"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(content),
          }}
        />

        {!changingColor ? (
          <div
            className="bottom-toolbar absolute bottom-2 left-3 right-3 h-8 flex items-center justify-between pt-2 border-t border-[#E5E7EB]"
            ref={bottomToolbar}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="p-1.5 text-[#000000] hover:bg-[#F5F1E8] transition-colors duration-200"
              onClick={(e) => {
                e.stopPropagation();
                setChangingColor(true);
              }}
              aria-label="Change note paper style"
            >
              <IconPalette size={15} />
            </button>

            <button
              type="button"
              className="p-1.5 text-[#000000] hover:bg-[#F5F1E8] transition-colors duration-200"
              onClick={handlePin}
              aria-label={note.Pinned ? "Unpin note" : "Pin note"}
            >
              {note.Pinned ? <IconPinFilled size={15} /> : <IconPin size={15} />}
            </button>

            <button
              ref={editButton}
              type="button"
              className="p-1.5 text-[#000000] hover:bg-[#F5F1E8] transition-colors duration-200"
              onClick={handleEdit}
              aria-label="Edit note"
            >
              <IconPencil size={15} />
            </button>

            <button
              type="button"
              className="p-1.5 text-[#000000] hover:bg-[#F5F1E8] transition-colors duration-200"
              onClick={handleDelete}
              aria-label="Delete note"
            >
              <IconTrash size={15} />
            </button>
          </div>
        ) : (
          <div
            className="absolute bottom-2 left-3 right-3 h-8 flex items-center justify-between bg-[#FFFFFF] border border-[#000000] px-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close style picker"
              className="p-1 text-[#000000]"
              onClick={(e) => {
                e.stopPropagation();
                setChangingColor(false);
              }}
            >
              <IconCircleX size={15} />
            </button>
            {SWATCH_KEYS.map((swatchKey) => (
              <button
                key={swatchKey}
                type="button"
                onClick={(e) => selectColor(e, swatchKey)}
                className="w-4 h-4 border border-[#000000]"
                style={{ backgroundColor: noteColorTokens[swatchKey].swatch }}
                aria-label={`Apply ${noteColorTokens[swatchKey].name} style`}
              />
            ))}
          </div>
        )}
      </SwissCard>

      {isEditing && note && (
        <FloatingContainer
          clicked={isEditing}
          setClicked={setIsEditing}
          selectedItem="newNote"
          note={note}
        />
      )}
    </>
  );
};
