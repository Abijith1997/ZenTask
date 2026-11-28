import { HomeViewProps } from "@/Interface/Types";
import { TaskList } from "@/Pages/Display/Task/TaskList";
import { Gemini } from "./Gemini/Gemini";
import { useSelector } from "react-redux";
import { RootState } from "@/Store";
import { SwissBadge, SwissCard } from "@shared";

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
  const displayName =
    user && !user.is_anonymous ? user.user_metadata?.full_name : undefined;
  const activeCount = tasks.filter((t) => !t.completed).length;

  return (
    <SwissCard
      variant="rule"
      className="home-view flex gap-8 flex-col items-center justify-start pt-6 pb-10 px-2 sm:px-6 h-full w-full mt-6"
    >
      <section className="w-full flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow !text-xs mb-2">Workspace Overview</p>
          <h1 className="text-3xl sm:text-5xl font-light tracking-[-0.01em] text-[#000000]">
            Today&apos;s Focus{displayName ? ` — ${displayName}` : ""}
          </h1>
        </div>

        <SwissBadge
          tone="paper"
          label={`${activeCount} Active ${activeCount === 1 ? "Task" : "Tasks"}`}
        />
      </section>

      <section className="w-full pt-6">
        <Gemini homeTasks={tasks} />
      </section>

      <section className="inside-home flex w-full h-full items-start justify-center pt-6">
        <div className="task-list-section flex flex-col items-center w-full h-auto">
          <TaskList
            user={user}
            clicked={clicked}
            setClicked={setClicked}
            setSelectedItem={setSelectedItem}
            setSelectedTask={setSelectedTask}
            filterActive={filterActive}
            filterCategory={filterCategory}
          />
        </div>
      </section>
    </SwissCard>
  );
};
