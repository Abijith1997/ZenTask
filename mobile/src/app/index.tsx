import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getPriorityToken,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuCheckbox,
  NeuInput,
  neumorphicLight,
  type PriorityKey,
  type TagKey,
} from "@shared";
import { BottomTabInset } from "@/constants/theme";

interface MobileTaskItem {
  id: string;
  title: string;
  priority: PriorityKey;
  tag: TagKey;
  completed: boolean;
  steps?: string[];
}

const INITIAL_TASKS: MobileTaskItem[] = [
  {
    id: "1",
    title: "Prepare Q4 product launch & rollout",
    priority: "High",
    tag: "work",
    completed: false,
    steps: [
      "1. Finalize release checklist (20 min)",
      "2. Verify staging health check (30 min)",
      "3. Share rollout summary with team (10 min)",
    ],
  },
  {
    id: "2",
    title: "Evening walk & disconnect screen time",
    priority: "Medium",
    tag: "personal",
    completed: false,
  },
];

export default function HomeScreen() {
  const [tasks, setTasks] = useState<MobileTaskItem[]>(INITIAL_TASKS);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>("1");

  const addTask = () => {
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      {
        id: String(Date.now()),
        title: trimmed,
        priority: "Medium",
        tag: "idea",
        completed: false,
      },
      ...prev,
    ]);
    setNewTaskTitle("");
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.brandTitle}>ZenTask</Text>
              <Text style={styles.subtitle}>
                Calm Focus · Shared Neumorphic UI
              </Text>
            </View>
            <NeuBadge
              tone="primary"
              label={`${tasks.filter((t) => !t.completed).length} Active`}
            />
          </View>

          {/* Quick Add Task */}
          <NeuCard variant="raised" style={styles.quickAddCard}>
            <Text style={styles.sectionLabel}>Capture &amp; Simplify</Text>
            <View style={styles.inputRow}>
              <View style={styles.flexInput}>
                <NeuInput
                  value={newTaskTitle}
                  onChangeText={setNewTaskTitle}
                  placeholder="Add a task to simplify..."
                />
              </View>
              <NeuButton variant="primary" size="md" label="Add" onPress={addTask} />
            </View>
          </NeuCard>

          {/* Task List */}
          <View style={styles.listSection}>
            {tasks.map((task) => {
              const pToken = getPriorityToken(task.priority);
              const isExpanded = expandedId === task.id;
              return (
                <NeuCard
                  key={task.id}
                  variant="sm"
                  accentColor={pToken.accent}
                  style={styles.taskCard}
                >
                  <View style={styles.taskHeader}>
                    <NeuCheckbox
                      checked={task.completed}
                      onToggle={() => toggleTask(task.id)}
                    />
                    <View style={styles.taskBody}>
                      <Text
                        style={[
                          styles.taskTitle,
                          task.completed && styles.taskCompleted,
                        ]}
                      >
                        {task.title}
                      </Text>
                      <View style={styles.badgeRow}>
                        <NeuBadge priority={task.priority} />
                        <NeuBadge tag={task.tag} />
                      </View>
                    </View>
                    {task.steps && (
                      <NeuButton
                        variant={isExpanded ? "neu" : "ai"}
                        size="sm"
                        active={isExpanded}
                        label={isExpanded ? "Hide AI" : "✨ AI"}
                        onPress={() =>
                          setExpandedId(isExpanded ? null : task.id)
                        }
                      />
                    )}
                  </View>

                  {isExpanded && task.steps && (
                    <NeuCard variant="inset" style={styles.stepsBox}>
                      <Text style={styles.stepsHeading}>
                        ✨ AI Simplified Steps
                      </Text>
                      {task.steps.map((step) => (
                        <Text key={step} style={styles.stepItem}>
                          {step}
                        </Text>
                      ))}
                    </NeuCard>
                  )}
                </NeuCard>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: neumorphicLight.bg,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: BottomTabInset + 32,
    gap: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: neumorphicLight.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "600",
    color: neumorphicLight.textMuted,
    marginTop: 2,
  },
  quickAddCard: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: neumorphicLight.textSecondary,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  flexInput: {
    flex: 1,
  },
  listSection: {
    gap: 14,
  },
  taskCard: {
    gap: 12,
  },
  taskHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  taskBody: {
    flex: 1,
    gap: 6,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: neumorphicLight.textPrimary,
  },
  taskCompleted: {
    textDecorationLine: "line-through",
    color: neumorphicLight.textMuted,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  stepsBox: {
    padding: 12,
    gap: 6,
  },
  stepsHeading: {
    fontSize: 12,
    fontWeight: "800",
    color: neumorphicLight.aiSoftText,
  },
  stepItem: {
    fontSize: 13,
    fontWeight: "500",
    color: neumorphicLight.textPrimary,
  },
});
