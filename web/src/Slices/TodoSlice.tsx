import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { getStoredUser, isCloudSyncEnabled } from "../lib/authApi";
import {
  readBrowserCacheAsync,
  readBrowserCacheSync,
  writeBrowserCache,
} from "../lib/browserCache";
import { supabase } from "../supabaseClient";
import { Task } from "../Interface/Types";

const getTaskCacheKey = (): string => {
  const user = getStoredUser();
  if (user?.is_anonymous && user.id) {
    return `zentask_anon_tasks_${user.id}`;
  }
  return "zentask_local_tasks";
};

export const loadLocalTasks = (): Task[] => {
  const primary = readBrowserCacheSync<Task[] | null>(getTaskCacheKey(), null);
  if (primary !== null) return primary;
  return readBrowserCacheSync<Task[]>("zentask_local_tasks", []);
};

export const loadLocalTasksFromBrowserCache = async (): Promise<Task[]> => {
  const primary = await readBrowserCacheAsync<Task[] | null>(
    getTaskCacheKey(),
    null
  );
  if (primary !== null) return primary;
  return readBrowserCacheAsync<Task[]>("zentask_local_tasks", []);
};

const saveLocalTasks = (tasks: Task[]) => {
  writeBrowserCache(getTaskCacheKey(), tasks);
  writeBrowserCache("zentask_local_tasks", tasks);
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

    if (!isCloudSyncEnabled()) {
      const anonId = getStoredUser()?.id ?? "anonymous";
      return [{ ...task, uid: task.uid || anonId }];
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

    if (!isCloudSyncEnabled()) {
      const state = getState() as { todo: TodoState };
      const existing = state.todo.tasks.find((t) => t.id === id);
      if (!existing) {
        return rejectWithValue("Task not found in browser cache.");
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

    if (!isCloudSyncEnabled()) {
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
      if (!isCloudSyncEnabled()) saveLocalTasks(state.tasks);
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
      if (!isCloudSyncEnabled()) saveLocalTasks(state.tasks);
    },
    deleteTaskLocally: (state, action: PayloadAction<string>) => {
      const taskIdToDelete = action.payload;
      state.tasks = state.tasks.filter((task) => task.id !== taskIdToDelete);
      if (!isCloudSyncEnabled()) saveLocalTasks(state.tasks);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(insertTasks.fulfilled, (state, action) => {
        const tasks = action.payload;
        if (Array.isArray(tasks)) {
          state.tasks = [...state.tasks, ...tasks];
          if (!isCloudSyncEnabled()) saveLocalTasks(state.tasks);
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
              if (!isCloudSyncEnabled()) saveLocalTasks(state.tasks);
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
            if (!isCloudSyncEnabled()) saveLocalTasks(state.tasks);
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
