import { AuthUser, Task } from "@/Interface/Types";
import { TaskList } from "@/Pages/Display/Task/TaskList";
import { Gemini } from "./HomeView/Gemini/Gemini";
import { FloatingContainer } from "./CreateNew/Floating";
import { IconPlus, IconSquarePlus } from "@tabler/icons-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/Store";
import { Button } from "@/components/ui/button";
import { SwissBadge, SwissButton, SwissCard, swissPalette, tagTokens } from "@shared";

interface TasksPageProps {
  user: AuthUser | null;
  filterCategory: string;
  filterActive: boolean;
  setFilterCategory: (category: string) => void;
  isFilterActive: (active: boolean) => void;
}

export const TasksPage = ({
  user,
  filterCategory,
  filterActive,
  setFilterCategory,
  isFilterActive,
}: TasksPageProps) => {
  const [clicked, setClicked] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string | null>("newTask");
  const [selectedTask, setSelectedTask] = useState<Task | undefined>(undefined);
  const tasks = useSelector((state: RootState) => state.todo.tasks);

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  const categories = [
    { id: "all", name: "All Tasks", rule: swissPalette.black },
    { id: "personal", name: tagTokens.personal.label, rule: tagTokens.personal.indicator },
    { id: "work", name: tagTokens.work.label, rule: tagTokens.work.indicator },
    { id: "idea", name: tagTokens.idea.label, rule: tagTokens.idea.indicator },
  ];

  const handleOpenNewTask = () => {
    setSelectedTask(undefined);
    setSelectedItem("newTask");
    setClicked(true);
  };

  const handleCategoryClick = (categoryId: string) => {
    if (categoryId === "all") {
      isFilterActive(false);
      setFilterCategory("all");
      return;
    }
    if (categoryId === filterCategory && filterActive) {
      isFilterActive(false);
      setFilterCategory("all");
    } else {
      isFilterActive(true);
      setFilterCategory(categoryId);
    }
  };

  return (
    <div className="tasks-page flex flex-col items-stretch justify-start box-border flex-1 min-w-0 w-full p-4 sm:p-10">
      {/* Header & Task-only Action Bar */}
      <div className="w-full flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E7EB] pb-6">
        <div>
          <p className="eyebrow !text-xs mb-2">Focused View</p>
          <h1 className="text-3xl sm:text-5xl font-light tracking-[-0.01em] text-[#000000]">
            Tasks
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SwissBadge
            tone="paper"
            label={`${activeCount} Active · ${completedCount} Done`}
          />
          <Button
            variant="default"
            onClick={handleOpenNewTask}
            className="hidden sm:inline-flex"
          >
            <IconSquarePlus size={16} stroke={1.5} />
            <span>New Task</span>
          </Button>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-2 pt-5">
        {categories.map((cat) => {
          const isSelected =
            cat.id === "all"
              ? !filterActive || filterCategory === "all"
              : filterActive && filterCategory === cat.id;

          return (
            <SwissButton
              key={cat.id}
              variant="outline"
              size="sm"
              active={isSelected}
              onPress={() => handleCategoryClick(cat.id)}
            >
              <span
                className="w-2.5 h-0.5 shrink-0"
                style={{
                  backgroundColor: isSelected ? "#FFFFFF" : cat.rule,
                }}
                aria-hidden="true"
              />
              <span>{cat.name}</span>
            </SwissButton>
          );
        })}
      </div>

      {/* AI Task Prioritizer + Task List */}
      <SwissCard
        variant="rule"
        className="flex gap-8 flex-col items-center justify-start pt-6 pb-10 px-2 sm:px-6 w-full mt-6"
      >
        <section className="w-full">
          <Gemini homeTasks={tasks} />
        </section>

        <section className="w-full pt-4 border-t border-[#E5E7EB]">
          <TaskList
            user={user}
            clicked={clicked}
            setClicked={setClicked}
            setSelectedItem={setSelectedItem}
            setSelectedTask={setSelectedTask}
            filterActive={filterActive}
            filterCategory={filterCategory}
          />
        </section>
      </SwissCard>

      {/* Mobile Floating New Task Button */}
      <div className="fixed sm:hidden bottom-5 right-6 z-50">
        <Button
          aria-label="Add new task"
          className="rounded-none bg-[#000000] text-[#FFFFFF] hover:bg-[#1F2937] border border-[#000000] !h-[3.5rem] w-[3.5rem]"
          onClick={handleOpenNewTask}
        >
          <IconPlus size={20} />
        </Button>
      </div>

      {clicked && (
        <FloatingContainer
          clicked={clicked}
          setSelectedTask={setSelectedTask}
          setClicked={setClicked}
          selectedItem={selectedItem}
          selectedTask={selectedTask}
        />
      )}
    </div>
  );
};
