import { useState } from "react";
import { IconPlus } from "@tabler/icons-react";
import { FloatingContainer } from "@/Pages/Home/MainApp/CreateNew/Floating";
import { NeuCard } from "@shared";

export const InstantNote = () => {
  const [clicked, setClicked] = useState<boolean>(false);

  return (
    <div className="instant-note py-4 w-full flex flex-col items-center justify-center">
      <NeuCard
        variant="inset"
        onPress={() => setClicked(true)}
        className="w-full max-w-[420px] px-4 py-3 flex items-center justify-between"
      >
        <span className="text-xs sm:text-sm font-semibold text-[#475569]">
          Click to capture a quick note...
        </span>
        <IconPlus size={16} className="text-[#0F766E]" />
      </NeuCard>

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
