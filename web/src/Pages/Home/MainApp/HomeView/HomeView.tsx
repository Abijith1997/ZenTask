import { HomeViewProps } from "@/Interface/Types";
import { TaskList } from "@/Pages/Display/Task/TaskList";
import { DisplayNotes } from "@/Pages/Display/Note/DisplayNotes";
import { Gemini } from "./Gemini/Gemini";
import { IconArrowRight, IconNote } from "@tabler/icons-react";
import { useSelector } from "react-redux";
import { RootState } from "@/Store";
import { SwissBadge, SwissButton, SwissCard } from "@shared";

export const HomeView = ({
  user,
  clicked,
  setClicked,
  setSelectedItem,
  setSelectedTask,
  filterActive,
  filterCategory,
  setCurrentPage,
}: HomeViewProps & { setCurrentPage?: (value: string) => void }) => {
  const tasks = useSelector((state: RootState) => state.todo.tasks);
  const notes = useSelector((state: RootState) => state.note.notes);
  const displayName =
    user && !user.is_anonymous ? user.user_metadata?.full_name : undefined;
  const activeCount = tasks.filter((t) => !t.completed).length;

  const previewNotes = [...notes]
    .sort((a, b) => Number(Boolean(b.Pinned)) - Number(Boolean(a.Pinned)))
    .slice(0, 6);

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

        <div className="flex flex-wrap items-center gap-2.5">
          <SwissBadge
            tone="paper"
            label={`${activeCount} Active ${activeCount === 1 ? "Task" : "Tasks"}`}
          />
          <SwissBadge
            tone="default"
            label={`${notes.length} ${notes.length === 1 ? "Note" : "Notes"}`}
          />
        </div>
      </section>

      <section className="w-full pt-6">
        <Gemini homeTasks={tasks} />
      </section>

      {/* Combined Home Grid: Tasks + Notes */}
      <section className="inside-home w-full pt-6 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Tasks Panel */}
        <div className="xl:col-span-7 flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
            <div>
              <p className="eyebrow !text-[11px]">Priority Queue</p>
              <h2 className="text-xl font-light text-[#000000]">Tasks</h2>
            </div>
            {setCurrentPage && (
              <SwissButton
                variant="outline"
                size="sm"
                onPress={() => setCurrentPage("Tasks")}
              >
                <span>Tasks Only</span>
                <IconArrowRight size={14} />
              </SwissButton>
            )}
          </div>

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
        </div>

        {/* Notes Panel */}
        <div className="xl:col-span-5 flex flex-col gap-4 w-full xl:border-l xl:border-[#E5E7EB] xl:pl-8">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
            <div>
              <p className="eyebrow !text-[11px]">Pinned &amp; Recent</p>
              <h2 className="text-xl font-light text-[#000000]">Notes</h2>
            </div>
            {setCurrentPage && (
              <SwissButton
                variant="outline"
                size="sm"
                onPress={() => setCurrentPage("Note")}
              >
                <span>Notes Only</span>
                <IconArrowRight size={14} />
              </SwissButton>
            )}
          </div>

          {previewNotes.length > 0 ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
              {previewNotes.map((note) => (
                <DisplayNotes
                  key={note.id}
                  note={note}
                  content={note.Content}
                  image={note.Image}
                />
              ))}
            </div>
          ) : (
            <div className="band p-6 border border-[#E5E7EB] flex flex-col items-start gap-3">
              <p className="text-sm text-[#4B5563]">
                No notes captured yet. Jot down quick ideas or reference notes
                alongside your tasks.
              </p>
              <SwissButton
                variant="outline"
                size="sm"
                onPress={() => {
                  setSelectedItem("newNote");
                  setClicked(true);
                }}
              >
                <IconNote size={14} />
                <span>Create First Note</span>
              </SwissButton>
            </div>
          )}
        </div>
      </section>
    </SwissCard>
  );
};
