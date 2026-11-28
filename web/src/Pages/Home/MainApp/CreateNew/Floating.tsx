import { useEffect, useRef, useState } from "react";
import { IconX } from "@tabler/icons-react";
import { FloatingContainerProps } from "@/Interface/Types";
import { AddTask } from "./AddNew/Task/AddTask";
import { AddNote } from "./AddNew/Note/AddNote";
import { getNoteColorToken, NeuButton, NeuCard } from "@shared";

export const FloatingContainer = ({
  clicked,
  setClicked,
  selectedItem,
  setSelectedTask,
  note,
  selectedTask,
}: FloatingContainerProps) => {
  const floatref = useRef<HTMLDivElement | null>(null);
  const dateRef = useRef<HTMLDivElement | null>(null);
  const ddmRef = useRef<HTMLDivElement | null>(null);
  const [selectingDate, setSelectingDate] = useState(false);
  const [color, setColor] = useState<string>(note?.color || "default");

  useEffect(() => {
    setColor(note?.color || "default");
  }, [note?.color, clicked]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && clicked) {
        setClicked(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [clicked, setClicked]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        (dateRef?.current && dateRef.current.contains(event.target as Node)) ||
        (ddmRef?.current && ddmRef.current.contains(event.target as Node))
      ) {
        return;
      }
      if (
        clicked &&
        floatref.current &&
        !floatref.current.contains(event.target as Node)
      ) {
        setClicked(false);
      }
    };

    const timer = setTimeout(() => {
      document.addEventListener("click", handleClickOutside);
    }, 300);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handleClickOutside);
    };
  }, [clicked, setClicked, selectingDate]);

  const notePalette = getNoteColorToken(
    selectedItem === "newNote" ? color : "default"
  );

  return (
    <>
      {clicked && (
        <div className="complete-floating w-screen h-screen flex items-center justify-center bg-slate-900/35 backdrop-blur-[3px] fixed top-0 left-0 z-200 p-4">
          <div ref={floatref} className="w-full max-w-[520px]">
            <NeuCard
              variant="raised"
              backgroundColor={notePalette.bg}
              className="p-6 relative flex flex-col w-full"
            >
              <div className="absolute top-4 right-4 z-10">
                <NeuButton
                  variant="neu"
                  size="sm"
                  className="!p-2"
                  onPress={() => {
                    if (setSelectedTask) {
                      setSelectedTask(undefined);
                    }
                    setClicked(false);
                  }}
                >
                  <IconX size={16} className="text-[#0F172A]" />
                </NeuButton>
              </div>

              {selectedItem === "newTask" ? (
                <AddTask
                  clicked={clicked}
                  setClicked={setClicked}
                  dateRef={dateRef}
                  selectingDate={selectingDate}
                  setSelectingDate={setSelectingDate}
                  ddmRef={ddmRef}
                  task={selectedTask}
                />
              ) : selectedItem === "newNote" ? (
                <AddNote
                  note={note}
                  clicked={clicked}
                  setClicked={setClicked}
                  setColor={setColor}
                />
              ) : null}
            </NeuCard>
          </div>
        </div>
      )}
    </>
  );
};
