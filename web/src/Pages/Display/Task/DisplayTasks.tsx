import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../Store";
import { IconPencil, IconTrashFilled } from "@tabler/icons-react";
import { format, formatDistanceToNow, differenceInMinutes } from "date-fns";
import { DisplayTasksProps } from "@/Interface/Types";
import { cn } from "@/lib/utils";
import {
  deleteTask,
  getDueColor,
  handleCheck,
} from "./Parts/Functions/taskFunctions";
import { GeminiSVG } from "@/SVG/SVGs";
import { GeminiHTMLViewer } from "./Parts/GeminiParser";
import {
  handleGeminiSave,
  invokeGemini,
} from "./Parts/Functions/GeminiFunctions";
import { TagRenderer } from "./Parts/TagRenderer";
import {
  getPriorityToken,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuCheckbox,
} from "@shared";

export const DisplayTasks = ({
  task,
  checked,
  setChecked,
  clicked,
  setClicked,
  setSelectedItem,
  setSelectedTask,
}: DisplayTasksProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  const [generateNew, setGenerateNew] = useState(false);
  const tasks = useSelector((state: RootState) => state.todo.tasks);

  useEffect(() => {
    setChecked(task.completed);
  }, [task.completed, setChecked]);

  const priorityMeta = getPriorityToken(task.Priority);

  const handleEdit = () => {
    setSelectedItem("newTask");
    setClicked(!clicked);
    setSelectedTask(task);
  };

  const callHandleCheck = () => {
    handleCheck({
      checked,
      setChecked,
      task,
      tasks,
      dispatch,
    });
  };

  const callHandleGeminiSave = () => {
    handleGeminiSave({
      response,
      dispatch,
      task,
    });
    setGenerateNew(false);
  };

  const handleDelete = () => {
    deleteTask(task.id, dispatch);
  };

  return (
    <div className="outer-display-task w-full flex items-center justify-center py-1.5 sm:px-2 gap-3">
      {/* Tactile Neumorphic AI Simplify Trigger */}
      <button
        type="button"
        title="Simplify this task with AI"
        aria-label="Simplify this task with AI"
        className="neu-btn w-10 h-10 rounded-xl p-2 flex items-center justify-center shrink-0 hover:scale-105"
        onClick={(e) =>
          invokeGemini({
            e: e as unknown as React.MouseEvent<HTMLDivElement>,
            setGenerateNew,
            setResponse,
            setLoading,
            response,
            task,
          })
        }
      >
        <div className="w-5 h-5 flex items-center justify-center">
          <GeminiSVG />
        </div>
      </button>

      {/* Extruded Neumorphic Task Card */}
      <NeuCard
        variant="sm"
        accentColor={priorityMeta.accent}
        className="flex-1 px-5 py-4 flex flex-col gap-3"
      >
        <div
          className="flex items-start justify-between w-full gap-4"
          onDoubleClick={handleEdit}
        >
          <div className="flex items-start gap-3.5 flex-1 min-w-0">
            <div className="pt-0.5">
              <NeuCheckbox checked={checked} onToggle={callHandleCheck} />
            </div>

            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className={cn(
                    "font-bold text-sm sm:text-base text-[#0F172A] break-words",
                    checked && "line-through text-[#64748B]"
                  )}
                >
                  {task.Title}
                </h2>
                {task.Priority && task.Priority !== "None" && (
                  <NeuBadge priority={task.Priority} />
                )}
              </div>

              {task.description && (
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed break-words">
                  {task.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                {task.Due &&
                  (() => {
                    const dueDate = new Date(task.Due);
                    const minutesUntilDue = differenceInMinutes(
                      dueDate,
                      new Date()
                    );
                    const colorClass = getDueColor({
                      minutesUntilDue,
                      checked,
                    });

                    return (
                      <span className={cn("text-xs", colorClass)}>
                        ⏰ Due{" "}
                        {formatDistanceToNow(dueDate, { addSuffix: true })} (
                        {format(dueDate, "dd MMM, hh:mm a")})
                      </span>
                    );
                  })()}

                <TagRenderer tags={task.Tags} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <NeuButton
              variant="neu"
              size="sm"
              className="!px-2.5"
              onPress={handleEdit}
            >
              <IconPencil size={15} className="text-[#334155]" />
            </NeuButton>
            <NeuButton
              variant="neu"
              size="sm"
              className="!px-2.5"
              onPress={handleDelete}
            >
              <IconTrashFilled size={15} className="text-[#B91C1C]" />
            </NeuButton>
          </div>
        </div>

        {/* AI Task Breakdown Panel */}
        {task.Gemini_ID && !generateNew ? (
          <GeminiHTMLViewer url={task.Gemini_ID} />
        ) : loading ? (
          <div className="w-full py-2 text-xs font-semibold text-[#4F46E5] animate-pulse">
            Simplifying task with AI...
          </div>
        ) : response ? (
          <NeuCard
            variant="inset"
            accentColor="#4F46E5"
            className="w-full p-3.5 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3"
          >
            <div
              className="text-xs sm:text-sm text-[#0F172A] gemini-parser flex-1 space-y-1"
              dangerouslySetInnerHTML={{ __html: response }}
            />
            <div className="flex items-center gap-2 shrink-0">
              <NeuButton
                variant="primary"
                size="sm"
                onPress={callHandleGeminiSave}
                label="Pin Steps"
              />
              <NeuButton
                variant="neu"
                size="sm"
                onPress={() => {
                  setResponse("");
                  setGenerateNew(false);
                }}
                label="Dismiss"
              />
            </div>
          </NeuCard>
        ) : null}
      </NeuCard>
    </div>
  );
};
