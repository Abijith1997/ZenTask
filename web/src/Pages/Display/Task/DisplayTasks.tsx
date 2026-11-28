import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../Store";
import { IconPencil, IconTrash } from "@tabler/icons-react";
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
  SwissBadge,
  SwissButton,
  SwissCard,
  SwissCheckbox,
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
    <div className="outer-display-task w-full flex items-start justify-center py-2 gap-3">
      {/* Swiss Square AI Simplify Button */}
      <button
        type="button"
        title="Simplify this task with AI"
        aria-label={`Simplify task "${task.Title}" with AI`}
        className="mt-6 w-9 h-9 border border-[#000000] bg-[#FFFFFF] hover:bg-[#F5F1E8] hover:border-[#B38B6D] p-2 flex items-center justify-center shrink-0 transition-colors duration-200"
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
        <div className="w-4 h-4 flex items-center justify-center" aria-hidden="true">
          <GeminiSVG />
        </div>
      </button>

      {/* Swiss 2px Top-Rule Card */}
      <SwissCard
        variant="rule"
        topRuleColor={priorityMeta.ruleColor}
        className="flex-1 pb-5 flex flex-col gap-3"
      >
        <div
          className="flex items-start justify-between w-full gap-4"
          onDoubleClick={handleEdit}
        >
          <div className="flex items-start gap-3.5 flex-1 min-w-0">
            <div className="pt-1">
              <SwissCheckbox
                checked={checked}
                onToggle={callHandleCheck}
                label={`Mark "${task.Title}" as ${checked ? "incomplete" : "complete"}`}
              />
            </div>

            <div className="flex flex-col gap-1.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3
                  className={cn(
                    "font-normal text-base sm:text-lg text-[#000000] break-words",
                    checked && "line-through text-[#4B5563]"
                  )}
                >
                  {task.Title}
                </h3>
                {task.Priority && task.Priority !== "None" && (
                  <SwissBadge priority={task.Priority} />
                )}
              </div>

              {task.description && (
                <p className="text-sm text-[#4B5563] leading-relaxed break-words">
                  {task.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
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
                      <span
                        className={cn(
                          "text-xs uppercase tracking-[0.06em]",
                          colorClass
                        )}
                      >
                        Due {formatDistanceToNow(dueDate, { addSuffix: true })} ·{" "}
                        {format(dueDate, "dd MMM, HH:mm")}
                      </span>
                    );
                  })()}

                <TagRenderer tags={task.Tags} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <SwissButton
              variant="outline"
              size="icon"
              ariaLabel={`Edit task "${task.Title}"`}
              onPress={handleEdit}
            >
              <IconPencil size={15} />
            </SwissButton>
            <SwissButton
              variant="outline"
              size="icon"
              ariaLabel={`Delete task "${task.Title}"`}
              onPress={handleDelete}
            >
              <IconTrash size={15} />
            </SwissButton>
          </div>
        </div>

        {/* AI Task Breakdown Panel */}
        {task.Gemini_ID && !generateNew ? (
          <GeminiHTMLViewer url={task.Gemini_ID} />
        ) : loading ? (
          <div
            role="status"
            className="w-full py-2 text-xs uppercase tracking-[0.1em] text-[#4B5563]"
          >
            Simplifying task with AI...
          </div>
        ) : response ? (
          <SwissCard
            variant="band"
            className="w-full p-4 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4"
          >
            <div
              className="text-sm text-[#000000] gemini-parser flex-1 space-y-1"
              dangerouslySetInnerHTML={{ __html: response }}
            />
            <div className="flex items-center gap-2 shrink-0">
              <SwissButton
                variant="primary"
                size="sm"
                onPress={callHandleGeminiSave}
                label="Pin Steps"
              />
              <SwissButton
                variant="outline"
                size="sm"
                onPress={() => {
                  setResponse("");
                  setGenerateNew(false);
                }}
                label="Dismiss"
              />
            </div>
          </SwissCard>
        ) : null}
      </SwissCard>
    </div>
  );
};
