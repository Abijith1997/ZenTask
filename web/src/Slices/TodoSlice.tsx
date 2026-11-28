import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { supabase } from "../supabaseClient";
import { Task } from "../Interface/Types";

const LOCAL_TASKS_KEY = "zentask_local_tasks";

export const loadLocalTasks = (): Task[] => {
  try {
    const raw = localStorage.getItem(LOCAL_TASKS_KEY);
    return raw ? (JSON.parse(raw) as Task[]) : [];
  } catch {
    return [];
  }
};

const saveLocalTasks = (tasks: Task[]) => {
  try {
    localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.warn("Unable to save tasks locally:", err);
  }
};

interface TodoState {
  tasks: Task[];
}

interface TaskUpdate {
  id: string;
  updates: Partial<Omit<Task, "id">>;
}

const initialState: TodoState = {
  tasks: loadLocalTasks(),
};

export const insertTasks = createAsyncThunk(
  "tasks/insertTasks",
  async (task: Task, { rejectWithValue }) => {
    if (!task) {
      return rejectWithValue("No tasks to insert.");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session || !task.uid || task.uid === "guest") {
      return [{ ...task, uid: task.uid || "guest" }];
    }

    const { data, error } = await supabase.from("Todo").insert(task).select();
    if (error) {
      return rejectWithValue(error.message);
    }

    return data as Task[];
  }
);

export const updateTaskInDB = createAsyncThunk(
  "tasks/updateTaskInDB",
  async (taskUpdate: TaskUpdate, { getState, rejectWithValue }) => {
    const { id, updates } = taskUpdate;

    if (!id || !updates) {
      return rejectWithValue("Invalid task update data.");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      const state = getState() as { todo: TodoState };
      const existing = state.todo.tasks.find((t) => t.id === id);
      if (!existing) {
        return rejectWithValue("Task not found locally.");
      }
      return [{ ...existing, ...updates } as Task];
    }

    const { data, error } = await supabase
      .from("Todo")
      .update(updates)
      .eq("id", id)
      .select();

    if (error) {
      return rejectWithValue(error.message);
    }
    return data as Task[];
  }
);

export const deleteTaskInDB = createAsyncThunk(
  "tasks/deleteTaskInDB",
  async (
    id: `${string}-${string}-${string}-${string}-${string}`,
    { getState, rejectWithValue }
  ) => {
    if (!id) {
      return rejectWithValue("No task ID provided.");
    }

    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      const state = getState() as { todo: TodoState };
      const existing = state.todo.tasks.find((t) => t.id === id);
      return existing ? [existing] : [{ id } as Task];
    }

    const { data, error } = await supabase
      .from("Todo")
      .delete()
      .eq("id", id)
      .select();
    if (error) {
      return rejectWithValue(error.message);
    }

    return data as Task[];
  }
);

const todoSlice = createSlice({
  name: "todo",
  initialState,
  reducers: {
    addTask: (state, action: PayloadAction<Task>) => {
      state.tasks.push(action.payload);
      saveLocalTasks(state.tasks);
    },
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.tasks = action.payload;
    },
    updateTaskLocally: (state, action: PayloadAction<Task | Task[]>) => {
      if (Array.isArray(action.payload)) {
        state.tasks = action.payload;
      } else {
        const updatedTask = action.payload;
        state.tasks = state.tasks.map((task) =>
          task.id === updatedTask.id ? updatedTask : task
        );
      }
      saveLocalTasks(state.tasks);
    },
    deleteTaskLocally: (state, action: PayloadAction<string>) => {
      const taskIdToDelete = action.payload;
      state.tasks = state.tasks.filter((task) => task.id !== taskIdToDelete);
      saveLocalTasks(state.tasks);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(insertTasks.fulfilled, (state, action) => {
        const tasks = action.payload;
        if (Array.isArray(tasks)) {
          state.tasks = [...state.tasks, ...tasks];
          saveLocalTasks(state.tasks);
        }
      })
      .addCase(insertTasks.rejected, (_state, action) => {
        console.error("Error inserting tasks:", action.payload);
      })
      .addCase(updateTaskInDB.fulfilled, (state, action) => {
        if (action.payload && Array.isArray(action.payload)) {
          const updatedTask = action.payload[0] as Task;
          if (updatedTask) {
            const index = state.tasks.findIndex(
              (task) => task.id === updatedTask.id
            );
            if (index !== -1) {
              state.tasks[index] = updatedTask;
              saveLocalTasks(state.tasks);
            }
          }
        }
      })
      .addCase(updateTaskInDB.rejected, (_state, action) => {
        console.error("Error updating task:", action.payload);
      })
      .addCase(deleteTaskInDB.fulfilled, (state, action) => {
        if (action.payload && Array.isArray(action.payload)) {
          const deletedTaskId = (action.payload[0] as Task)?.id;
          if (deletedTaskId) {
            state.tasks = state.tasks.filter(
              (task) => task.id !== deletedTaskId
            );
            saveLocalTasks(state.tasks);
          }
        }
      })
      .addCase(deleteTaskInDB.rejected, (_state, action) => {
        console.error("Error deleting task:", action.payload);
      });
  },
});

export const { addTask, setTasks, updateTaskLocally, deleteTaskLocally } =
  todoSlice.actions;

export default todoSlice.reducer;
