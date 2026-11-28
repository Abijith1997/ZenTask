import { HomeViewProps } from "@/Interface/Types";
import { TaskList } from "@/Pages/Display/Task/TaskList";
import { Gemini } from "./Gemini/Gemini";
import { useSelector } from "react-redux";
import { RootState } from "@/Store";
import { NeuBadge, NeuCard } from "@shared";

export const HomeView = ({
  user,
  clicked,
  setClicked,
  setSelectedItem,
  setSelectedTask,
  filterActive,
  filterCategory,
}: HomeViewProps) => {
  const tasks = useSelector((state: RootState) => state.todo.tasks);
  const displayName = user?.user_metadata?.full_name;
  const activeCount = tasks.filter((t) => !t.completed).length;

  return (
    <NeuCard
      variant="raised"
      className="home-view flex gap-5 flex-col items-center justify-start p-5 sm:p-8 h-full w-full mt-4"
    >
      <div className="w-full flex flex-wrap items-center justify-between gap-3 px-2">
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            Today&apos;s Focus
            {displayName ? (
              <span className="text-[#0F766E]"> · {displayName}</span>
            ) : null}
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#475569] mt-1">
            Organize priorities or ask AI to break complex tasks into simple
            steps.
          </p>
        </div>

        <NeuBadge
          tone="primary"
          label={`${activeCount} active ${activeCount === 1 ? "task" : "tasks"}`}
        />
      </div>

      <Gemini homeTasks={tasks} />

      <div className="inside-home flex w-full h-full items-start justify-center">
        <section className="task-list-section flex flex-col items-center w-full h-auto">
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
      </div>
    </NeuCard>
  );
};
