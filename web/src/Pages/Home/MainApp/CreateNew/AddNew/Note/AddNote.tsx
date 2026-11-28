import { useEffect, useRef, useState } from "react";
import {
  IconCircleX,
  IconPalette,
  IconPhoto,
  IconPin,
} from "@tabler/icons-react";
import { useDispatch } from "react-redux";
import { AddNoteProps, AuthUser, Note } from "@/Interface/Types";
import { AppDispatch } from "@/Store";
import { supabase } from "@/supabaseClient";
import { getStoredUser } from "@/lib/authApi";
import { insertNoteInDB, updateNoteInDB } from "@/Slices/NoteSlice";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NoteColorKey, noteColorTokens, SwissButton } from "@shared";

const SWATCH_KEYS: NoteColorKey[] = ["default", "yellow", "red", "green", "blue"];

export const AddNote = ({
  clicked,
  setClicked,
  note,
  setColor,
}: AddNoteProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [user] = useState<AuthUser | null>(() => getStoredUser());
  const [title, setTitle] = useState<string>(note?.Title ?? "");
  const dispatch = useDispatch<AppDispatch>();
  const [changingColor, setChangingColor] = useState(false);
  const [description, setDescription] = useState<string>(note?.Content ?? "");
  const [isPinned, setIsPinned] = useState<boolean>(note?.Pinned ?? false);
  const [image, setImage] = useState<File | string | null>(note?.Image || null);
  const [dbColor, setDBColor] = useState<string>(note?.color || "default");

  useEffect(() => {
    setColor(dbColor);
  }, [dbColor, setColor]);

  const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    if (!title && !description && !image) {
      return;
    }

    try {
      const isEmptyNote = Object.keys(note ?? {}).length === 0;
      let imageURL = "";

      if (image && image instanceof File) {
        if (user && !user.is_anonymous) {
          const fileName = `${Date.now()}-${image.name}`;
          const { error } = await supabase.storage
            .from("images")
            .upload(fileName, image);

          if (!error) {
            const { data: url } = supabase.storage
              .from("images")
              .getPublicUrl(fileName);
            imageURL = url.publicUrl;
          }
        } else {
          imageURL = await fileToDataUrl(image);
        }
      }

      if (!isEmptyNote) {
        await dispatch(
          updateNoteInDB({
            id: note!.id,
            updates: {
              Content: description,
              Title: title,
              Pinned: isPinned,
              updatedAt: new Date().toISOString(),
              Image: imageURL || note?.Image || "",
              color: dbColor,
            },
          })
        ).unwrap();
      } else {
        const newNote: Note = {
          id: crypto.randomUUID(),
          Content: description,
          created_at: new Date().toISOString(),
          uuid: user?.id ?? "guest",
          Title: title,
          Pinned: isPinned,
          updatedAt: new Date().toISOString(),
          Image: imageURL,
          color: dbColor,
        };
        await dispatch(insertNoteInDB(newNote)).unwrap();
      }

      setTitle("");
      setDescription("");
      setImage(null);
      setIsPinned(false);
      setClicked(false);
    } catch (err) {
      console.error("Error saving note:", err);
    }
  };

  if (!clicked) return null;

  return (
    <div className="w-full flex flex-col gap-5 pt-1 text-[#000000]">
      <div className="border-b border-[#E5E7EB] pb-3">
        <p className="eyebrow !text-xs mb-1">Notes</p>
        <h2 className="text-2xl font-light text-[#000000]">
          {note ? "Edit Note" : "New Note"}
        </h2>
      </div>

      {typeof image === "string" && image && (
        <img
          src={image}
          alt="Note attachment"
          className="w-full max-h-48 object-cover border border-[#E5E7EB]"
        />
      )}

      {image instanceof File && (
        <img
          src={URL.createObjectURL(image)}
          className="w-full max-h-48 object-cover border border-[#E5E7EB]"
          alt="Uploaded preview"
        />
      )}

      <div className="flex flex-col gap-3 w-full">
        <Input
          type="text"
          aria-label="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
        />
        <Textarea
          aria-label="Note content"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write your note..."
          className="min-h-[120px]"
        />
      </div>

      {!changingColor ? (
        <div className="flex flex-wrap justify-between items-center gap-3 w-full pt-2 border-t border-[#E5E7EB]">
          <div className="flex items-center gap-2">
            <SwissButton
              variant="outline"
              size="sm"
              onPress={() => setChangingColor(true)}
            >
              <IconPalette size={15} />
              <span>Style</span>
            </SwissButton>

            <SwissButton
              variant="outline"
              size="sm"
              active={isPinned}
              onPress={() => setIsPinned((prev) => !prev)}
            >
              <IconPin size={15} />
              <span>{isPinned ? "Pinned" : "Pin"}</span>
            </SwissButton>

            <SwissButton
              variant="outline"
              size="sm"
              onPress={() => inputRef.current?.click()}
            >
              <IconPhoto size={15} />
              <span>Image</span>
              <input
                type="file"
                accept="image/*"
                ref={inputRef}
                onChange={handleImageUpload}
                style={{ display: "none" }}
              />
            </SwissButton>
          </div>

          <SwissButton variant="primary" size="md" onPress={handleSave}>
            Save Note
          </SwissButton>
        </div>
      ) : (
        <div className="flex items-center justify-between bg-[#FFFFFF] border border-[#000000] px-3 py-2">
          <button
            type="button"
            aria-label="Close style selector"
            onClick={() => setChangingColor(false)}
            className="text-[#000000] p-1"
          >
            <IconCircleX size={16} />
          </button>
          <div className="flex items-center gap-3">
            {SWATCH_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                aria-label={`Select ${noteColorTokens[key].name} style`}
                onClick={() => {
                  setDBColor(key);
                  setChangingColor(false);
                }}
                className="w-5 h-5 border border-[#000000]"
                style={{ backgroundColor: noteColorTokens[key].swatch }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
