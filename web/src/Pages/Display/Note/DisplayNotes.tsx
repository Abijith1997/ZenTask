import {
  IconCircleX,
  IconPaletteFilled,
  IconPencil,
  IconPinFilled,
  IconTrashFilled,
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
  NeuCard,
  NoteColorKey,
  noteColorTokens,
} from "@shared";

const SWATCH_KEYS: NoteColorKey[] = ["default", "green", "red", "blue", "yellow"];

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
      <NeuCard
        variant="sm"
        backgroundColor={palette.bg}
        onPress={() => setIsEditing(true)}
        className="display-note mb-4 p-4 pb-11 w-full max-w-[340px] relative break-inside-avoid flex flex-col gap-2 hover:scale-[1.01]"
        style={{
          borderColor: palette.border,
          color: palette.text,
        }}
      >
        {image && (
          <img
            className="w-full max-h-44 object-cover rounded-xl mb-1"
            src={image}
            alt={note?.Title || "Note attachment"}
          />
        )}

        <h3
          className="font-bold text-base leading-snug break-words"
          style={{ color: palette.text }}
        >
          {note?.Title || "Untitled Note"}
        </h3>

        <div
          className="text-xs sm:text-sm leading-relaxed break-words"
          style={{ color: palette.muted }}
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(content),
          }}
        />

        {!changingColor ? (
          <div
            className="bottom-toolbar absolute bottom-2 left-3 right-3 h-8 flex items-center justify-between"
            ref={bottomToolbar}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
              style={{ color: palette.text }}
              onClick={(e) => {
                e.stopPropagation();
                setChangingColor(true);
              }}
              aria-label="Change note color"
            >
              <IconPaletteFilled size={15} />
            </button>

            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
              style={{ color: note.Pinned ? "#0F766E" : palette.text }}
              onClick={handlePin}
              aria-label="Pin note"
            >
              <IconPinFilled size={15} />
            </button>

            <button
              ref={editButton}
              type="button"
              className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
              style={{ color: palette.text }}
              onClick={handleEdit}
              aria-label="Edit note"
            >
              <IconPencil size={15} />
            </button>

            <button
              type="button"
              className="p-1.5 rounded-lg hover:bg-black/10 transition-colors text-[#B91C1C]"
              onClick={handleDelete}
              aria-label="Delete note"
            >
              <IconTrashFilled size={15} />
            </button>
          </div>
        ) : (
          <div
            className="absolute bottom-2 left-3 right-3 h-8 flex items-center justify-between bg-white/75 backdrop-blur-sm px-2 rounded-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="p-1 text-[#0F172A]"
              onClick={(e) => {
                e.stopPropagation();
                setChangingColor(false);
              }}
            >
              <IconCircleX size={16} />
            </button>
            {SWATCH_KEYS.map((swatchKey) => (
              <button
                key={swatchKey}
                type="button"
                onClick={(e) => selectColor(e, swatchKey)}
                className="w-5 h-5 rounded-full border border-slate-500 transition-transform hover:scale-110"
                style={{ backgroundColor: noteColorTokens[swatchKey].swatch }}
                aria-label={`Color ${swatchKey}`}
              />
            ))}
          </div>
        )}
      </NeuCard>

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
