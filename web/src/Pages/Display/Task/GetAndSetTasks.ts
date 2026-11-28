import { getAndSetTasksProps, Task } from "@/Interface/Types";
import { supabase } from "@/supabaseClient";

const splitAndSortTasks = (
  list: Task[],
  setCompletedTasks: (value: Task[]) => void,
  setIncompleteTasks: (value: Task[]) => void
) => {
  const sortByDueDate = (a: Task, b: Task) => {
    if (!a.Due) return 1;
    if (!b.Due) return -1;
    return new Date(a.Due).getTime() - new Date(b.Due).getTime();
  };

  const sorted = [...list].sort(sortByDueDate);
  setCompletedTasks(sorted.filter((task) => task.completed));
  setIncompleteTasks(sorted.filter((task) => !task.completed));
};

export const getAndSetTasks = ({
  user,
  tasks = [],
  setCompletedTasks,
  setIncompleteTasks,
}: getAndSetTasksProps) => {
  if (!user || user.is_anonymous) {
    splitAndSortTasks(tasks, setCompletedTasks, setIncompleteTasks);
    return;
  }

  const getTasks = async () => {
    const { data, error } = await supabase
      .from("Todo")
      .select()
      .eq("uid", user.id);
    if (error) {
      console.error("Error fetching tasks:", error);
      splitAndSortTasks(tasks, setCompletedTasks, setIncompleteTasks);
    } else if (data) {
      splitAndSortTasks(data as Task[], setCompletedTasks, setIncompleteTasks);
    }
  };
  getTasks();
};
