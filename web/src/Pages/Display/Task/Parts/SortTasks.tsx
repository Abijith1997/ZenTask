import { SortTasksProps } from "@/Interface/Types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { IconSortAscending, IconSortDescending } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { NeuButton, NeuCard } from "@shared";

export const SortTasks = ({
  sortCriterion,
  setSortCriterion,
}: SortTasksProps) => {
  const [displaySort, setDisplaySort] = useState<string>("Sort By");

  useEffect(() => {
    if (sortCriterion === "default") {
      setDisplaySort("Sort By");
    } else if (sortCriterion === "dateAsc") {
      setDisplaySort("Due Date ↑");
    } else if (sortCriterion === "dateDesc") {
      setDisplaySort("Due Date ↓");
    } else if (sortCriterion === "priorityAsc") {
      setDisplaySort("Priority ↑");
    } else if (sortCriterion === "priorityDesc") {
      setDisplaySort("Priority ↓");
    }
  }, [sortCriterion]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div>
          <NeuButton variant="neu" size="sm">
            <span>{sortCriterion === "default" ? "Sort By" : displaySort}</span>
          </NeuButton>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="z-[1000]">
        <NeuCard variant="raised" className="w-[165px] p-2 flex flex-col gap-1">
          <DropdownMenuItem
            className="text-xs font-semibold text-[#0F172A] flex items-center justify-between cursor-pointer hover:bg-[#DCE4EE] rounded-lg px-2.5 py-2 outline-none"
            onClick={() => setSortCriterion("dateAsc")}
          >
            <span>Date (Earliest)</span>
            <IconSortAscending size={15} />
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs font-semibold text-[#0F172A] flex items-center justify-between cursor-pointer hover:bg-[#DCE4EE] rounded-lg px-2.5 py-2 outline-none"
            onClick={() => setSortCriterion("dateDesc")}
          >
            <span>Date (Latest)</span>
            <IconSortDescending size={15} />
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs font-semibold text-[#0F172A] flex items-center justify-between cursor-pointer hover:bg-[#DCE4EE] rounded-lg px-2.5 py-2 outline-none"
            onClick={() => setSortCriterion("priorityDesc")}
          >
            <span>Priority (High first)</span>
            <IconSortDescending size={15} />
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs font-semibold text-[#0F172A] flex items-center justify-between cursor-pointer hover:bg-[#DCE4EE] rounded-lg px-2.5 py-2 outline-none"
            onClick={() => setSortCriterion("priorityAsc")}
          >
            <span>Priority (Low first)</span>
            <IconSortAscending size={15} />
          </DropdownMenuItem>
        </NeuCard>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
