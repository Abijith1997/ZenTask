import { IconSquareRoundedPlusFilled } from "@tabler/icons-react";
import { useState, useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { useDispatch } from "react-redux";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { taskSchema } from "./taskSchema";
import { AppDispatch } from "@/Store";
import { getStoredUser } from "@/lib/authApi";
import { insertTasks, updateTaskInDB } from "@/Slices/TodoSlice";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DateTimePicker } from "./Functions/DateTime";
import { AddTaskProps, AuthUser, Task } from "@/Interface/Types";
import { FormControl, FormField, FormItem } from "@/components/ui/form";
import { TagSelector } from "./Functions/TagSelector";
import { PrioritySelector } from "./Functions/PrioritySelector";

export const AddTask = ({
  clicked,
  setClicked,
  dateRef,
  selectingDate,
  setSelectingDate,
  ddmRef,
  task,
}: AddTaskProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [user] = useState<AuthUser | null>(() => getStoredUser());
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [formattedTime, setFormattedTime] = useState<string>("");
  const [tags, setTags] = useState<string[]>(
    task?.Tags
      ? String(task.Tags)
          .split(",")
          .map((tag) => tag.trim())
      : []
  );
  const [Priority, setPriority] = useState<string>(
    task?.Priority || "Priority"
  );
  const [priorityBg, setPriorityBg] = useState<string>("bg-background");

  useEffect(() => {
    Priority === "High"
      ? setPriorityBg("bg-red-400")
      : Priority === "Medium"
      ? setPriorityBg("bg-orange-300")
      : Priority === "Low"
      ? setPriorityBg("bg-yellow-200")
      : null;
  }, [Priority]);

  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      Title: task?.Title || "",
      description: task?.description || "",
      Due: task?.Due || "",
      id: task?.id || "",
      uid: "",
      completed: task?.completed || false,
      created_at: task?.created_at || new Date().toISOString(),
    },
  });

  const onSubmit = async (data: z.infer<typeof taskSchema>) => {
    try {
      const resolvedPriority = Priority === "Priority" ? "None" : Priority;
      if (task?.id) {
        await dispatch(
          updateTaskInDB({
            id: task.id,
            updates: {
              Title: data.Title,
              description: data.description || "",
              Due: formattedTime || task.Due || null,
              Tags: tags,
              Priority: resolvedPriority,
            },
          })
        );
      } else {
        const newTask: Task = {
          id: crypto.randomUUID(),
          uid: user?.id ?? "guest",
          Title: data.Title,
          description: data.description || "",
          completed: false,
          created_at: new Date().toISOString(),
          Due: formattedTime || null,
          Gemini_ID: null,
          Tags: tags,
          Priority: resolvedPriority,
        };

        await dispatch(insertTasks(newTask));
      }
      setClicked(false);
    } catch (err: unknown) {
      console.error("Failed to save task:", err);
    }
  };

  useEffect(() => {
    if (selectedTime) {
      const formatted = new Date(selectedTime).toISOString(); // ISO string format
      setFormattedTime(formatted);
    }
  }, [selectedTime]);

  const {
    formState: { errors },
  } = form;

  useEffect(() => {
    console.log(errors);
  }, [errors]);

  return (
    clicked && (
      <div className="w-full flex flex-col gap-5 pt-1 text-[#000000]">
        <div className="border-b border-[#E5E7EB] pb-3">
          <p className="eyebrow !text-xs mb-1">Tasks</p>
          <h2 className="text-2xl font-light text-[#000000]">
            {task ? "Update Task" : "Add New Task"}
          </h2>
        </div>
        <FormProvider {...form}>
          <form
            className="submit-form w-full gap-4 flex flex-col"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              control={form.control}
              name="Title"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormControl>
                    <Input
                      aria-label="Task title"
                      placeholder="Enter task..."
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormControl>
                    <Textarea
                      aria-label="Task description"
                      className="resize-none w-full min-h-[100px]"
                      placeholder="Add description..."
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="py-2 flex flex-col justify-start items-start relative gap-4 border-t border-[#E5E7EB] pt-4">
              <div
                className="flex flex-wrap gap-3 justify-between items-center w-full relative"
                onClick={() => setSelectingDate(!selectingDate)}
              >
                <div className="date-time">
                  <DateTimePicker
                    setSelectedTime={setSelectedTime}
                    dateRef={dateRef}
                    selectedTime={task?.Due}
                  />
                </div>
                <div
                  className="tags flex-1 flex items-center justify-end"
                  ref={ddmRef}
                >
                  <TagSelector tags={tags} setTags={setTags} />
                </div>
              </div>
              <PrioritySelector
                Priority={Priority}
                setPriority={setPriority}
                priorityBg={priorityBg}
              />
            </div>
            <div className="submit-container items-center justify-end gap-2 pt-2 border-t border-[#E5E7EB] flex">
              <Button className="rounded-none" type="submit">
                <IconSquareRoundedPlusFilled size={18} stroke={1.5} />
                <span>{task ? "Update Task" : "Add Task"}</span>
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
    )
  );
};
