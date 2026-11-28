import { useEffect, useRef, useState } from "react";
import { IconX } from "@tabler/icons-react";
import { FloatingContainerProps } from "@/Interface/Types";
import { AddTask } from "./AddNew/Task/AddTask";
import { AddNote } from "./AddNew/Note/AddNote";
import { getNoteColorToken, SwissButton, SwissCard } from "@shared";

export const FloatingContainer = ({
  clicked,
  setClicked,
  selectedItem,
  setSelectedTask,
  note,
  selectedTask,
}: FloatingContainerProps) => {
  const dateRef = useRef<HTMLDivElement | null>(null);
  const ddmRef = useRef<HTMLDivElement | null>(null);
  const [selectingDate, setSelectingDate] = useState(false);
  const [color, setColor] = useState<string>(note?.color || "default");

  useEffect(() => {
    setColor(note?.color || "default");
  }, [note?.color, clicked]);

  const handleClose = () => {
    if (setSelectedTask) {
      setSelectedTask(undefined);
    }
    setClicked(false);
  };

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && clicked) {
        if (setSelectedTask) {
          setSelectedTask(undefined);
        }
        setClicked(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [clicked, setClicked, setSelectedTask]);

  const notePalette = getNoteColorToken(
    selectedItem === "newNote" ? color : "default"
  );

  return (
    <>
      {clicked && (
        <div
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              handleClose();
            }
          }}
          className="complete-floating w-screen h-screen flex items-center justify-center bg-black/50 fixed top-0 left-0 z-200 p-4"
        >
          <div className="w-full max-w-[520px]">
            <SwissCard
              variant="overlay"
              backgroundColor={notePalette.bg}
              topRuleColor={notePalette.topRule}
              className="p-6 sm:p-8 relative flex flex-col w-full"
            >
              <div className="absolute top-5 right-5 z-20">
                <SwissButton
                  variant="outline"
                  size="icon"
                  ariaLabel="Close popup"
                  onPress={handleClose}
                >
                  <IconX size={18} stroke={2} />
                </SwissButton>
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
            </SwissCard>
          </div>
        </div>
      )}
    </>
  );
};
