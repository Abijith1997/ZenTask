import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getPriorityToken,
  SwissBadge,
  SwissButton,
  SwissCard,
  SwissCheckbox,
  SwissInput,
  swissPalette,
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
      "01 — Finalize release checklist (20 min)",
      "02 — Verify staging health check (30 min)",
      "03 — Share rollout summary with team (10 min)",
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
          {/* Swiss Typographic Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>ZENTASK · WORKSPACE</Text>
              <Text style={styles.brandTitle}>Today&apos;s Focus</Text>
            </View>
            <SwissBadge
              tone="paper"
              label={`${tasks.filter((t) => !t.completed).length} Active`}
            />
          </View>

          {/* Warm Swiss Paper Band for Capture */}
          <SwissCard variant="band" style={styles.quickAddCard}>
            <Text style={styles.eyebrow}>CAPTURE &amp; SIMPLIFY</Text>
            <View style={styles.inputRow}>
              <View style={styles.flexInput}>
                <SwissInput
                  value={newTaskTitle}
                  onChangeText={setNewTaskTitle}
                  placeholder="Add a task to simplify..."
                  ariaLabel="New task title"
                />
              </View>
              <SwissButton
                variant="primary"
                size="md"
                label="Add"
                onPress={addTask}
              />
            </View>
          </SwissCard>

          {/* Swiss 2px Top-Rule Task List */}
          <View style={styles.listSection}>
            {tasks.map((task) => {
              const pToken = getPriorityToken(task.priority);
              const isExpanded = expandedId === task.id;
              return (
                <SwissCard
                  key={task.id}
                  variant="rule"
                  topRuleColor={pToken.ruleColor}
                  style={styles.taskCard}
                >
                  <View style={styles.taskHeader}>
                    <SwissCheckbox
                      checked={task.completed}
                      onToggle={() => toggleTask(task.id)}
                      label={`Mark ${task.title} complete`}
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
                        <SwissBadge priority={task.priority} />
                        <SwissBadge tag={task.tag} />
                      </View>
                    </View>
                    {task.steps && (
                      <SwissButton
                        variant="outline"
                        size="sm"
                        active={isExpanded}
                        label={isExpanded ? "Hide AI" : "Simplify"}
                        onPress={() =>
                          setExpandedId(isExpanded ? null : task.id)
                        }
                      />
                    )}
                  </View>

                  {isExpanded && task.steps && (
                    <SwissCard variant="band" style={styles.stepsBox}>
                      <Text style={styles.eyebrow}>AI ACTION PLAN</Text>
                      {task.steps.map((step) => (
                        <Text key={step} style={styles.stepItem}>
                          {step}
                        </Text>
                      ))}
                    </SwissCard>
                  )}
                </SwissCard>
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
    backgroundColor: swissPalette.white,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: BottomTabInset + 32,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: swissPalette.rule,
    paddingBottom: 16,
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: swissPalette.textSecondary,
    marginBottom: 4,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: "300",
    letterSpacing: -0.3,
    color: swissPalette.black,
  },
  quickAddCard: {
    paddingHorizontal: 16,
    gap: 10,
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
    gap: 20,
  },
  taskCard: {
    gap: 14,
  },
  taskHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  taskBody: {
    flex: 1,
    gap: 8,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "400",
    color: swissPalette.black,
  },
  taskCompleted: {
    textDecorationLine: "line-through",
    color: swissPalette.textSecondary,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  stepsBox: {
    paddingHorizontal: 14,
    gap: 8,
  },
  stepItem: {
    fontSize: 13,
    color: swissPalette.black,
    lineHeight: 20,
  },
});
