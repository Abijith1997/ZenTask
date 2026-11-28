import { useState } from "react";
import { IconPlus } from "@tabler/icons-react";
import { FloatingContainer } from "@/Pages/Home/MainApp/CreateNew/Floating";
import { SwissButton } from "@shared";

export const InstantNote = () => {
  const [clicked, setClicked] = useState<boolean>(false);

  return (
    <div className="instant-note py-4 w-full flex flex-col items-start justify-center">
      <SwissButton
        variant="outline"
        size="md"
        onPress={() => setClicked(true)}
        className="w-full max-w-[420px] justify-between"
      >
        <span>Capture a new note...</span>
        <IconPlus size={15} />
      </SwissButton>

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
