import { IconNote, IconSquarePlus } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { handleNew } from "./AddNew/Functions";
import { CreateNewProps } from "@/Interface/Types";

export const CreateNew = ({ setSelectedItem, setClicked }: CreateNewProps) => {
  return (
    <div className="create-new-collapse flex gap-3">
      <Button
        variant="default"
        className="extra-button new-task-button"
        onClick={(e) => handleNew({ setSelectedItem, setClicked, event: e })}
      >
        <IconSquarePlus size={16} stroke={1.5} />
        <span>New Task</span>
      </Button>
      <Button
        variant="outline"
        className="extra-button new-note-button"
        onClick={(e) => handleNew({ setSelectedItem, setClicked, event: e })}
      >
        <IconNote size={16} stroke={1.5} />
        <span>New Note</span>
      </Button>
    </div>
  );
};
