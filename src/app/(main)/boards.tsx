import React, { useCallback, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useTaskStore } from "@/store/taskStore";
import { DraggableCard, DragStartPayload } from "@/components/DraggableCard";
import { CreateTaskModal } from "@/components/CreateTaskModal";
import { getDeadlineStyle, formatDate } from "@/utils/deadline";
import {
  COLUMN_WIDTH,
  COLUMN_GAP,
  COLUMN_PADDING_X,
} from "@/constants/board";
import { Task, TaskStatus } from "@/types";

// ── Column definitions ────────────────────────────────────────────────────────
const COLUMNS: {
  status: TaskStatus;
  label: string;
  color: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
}[] = [
  { status: "todo", label: "To Do", color: "#6b7280", icon: "bookmark-outline" },
  { status: "in-progress", label: "In Progress", color: "#f59e0b", icon: "sync-outline" },
  { status: "done", label: "Done", color: "#22c55e", icon: "checkmark-circle-outline" },
];

const COLUMN_STATUSES = COLUMNS.map((c) => c.status);

// ── Column position helpers ───────────────────────────────────────────────────
/**
 * Given the finger's absolute X on screen, the current horizontal scroll
 * offset, and the ScrollView's left edge on screen, return which column
 * status the finger is over, or null if between/outside columns.
 */
function getTargetColumn(
  absoluteX: number,
  scrollOffset: number,
  scrollViewLeft: number
): TaskStatus | null {
  const contentX = absoluteX - scrollViewLeft + scrollOffset - COLUMN_PADDING_X;
  if (contentX < 0) return null;

  const totalColWidth = COLUMN_WIDTH + COLUMN_GAP;
  const colIndex = Math.floor(contentX / totalColWidth);
  const withinCol = contentX - colIndex * totalColWidth;

  if (colIndex < 0 || colIndex >= COLUMN_STATUSES.length) return null;
  if (withinCol > COLUMN_WIDTH) return null; // finger is in the gap between columns

  return COLUMN_STATUSES[colIndex];
}

// ── Ghost card (floating copy shown while dragging) ───────────────────────────
const PRIORITY_GHOST = {
  low: { label: "Low", color: "#6b7280", bg: "#f3f4f6" },
  medium: { label: "Med", color: "#d97706", bg: "#fef3c7" },
  high: { label: "High", color: "#dc2626", bg: "#fee2e2" },
};

function GhostCard({ task }: { task: Task }) {
  const { borderColor, bgColor, labelColor, label } = getDeadlineStyle(task);
  const priority = PRIORITY_GHOST[task.priority];

  return (
    <View
      style={{
        width: COLUMN_WIDTH,
        backgroundColor: bgColor,
        borderLeftWidth: 4,
        borderLeftColor: borderColor,
        borderRadius: 12,
        padding: 12,
        elevation: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.28,
        shadowRadius: 14,
        transform: [{ scale: 1.04 }],
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 8,
          marginBottom: 6,
        }}
      >
        <Text
          style={{
            flex: 1,
            fontWeight: "700",
            fontSize: 14,
            color: "#111827",
            lineHeight: 20,
          }}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        <View
          style={{
            backgroundColor: priority.bg,
            paddingHorizontal: 6,
            paddingVertical: 2,
            borderRadius: 6,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: "700", color: priority.color }}>
            {priority.label}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View
          style={{
            backgroundColor: borderColor + "22",
            paddingHorizontal: 6,
            paddingVertical: 2,
            borderRadius: 6,
          }}
        >
          <Text style={{ fontSize: 10, color: labelColor, fontWeight: "700" }}>
            {label}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
          <Ionicons name="calendar-outline" size={10} color="#9ca3af" />
          <Text style={{ fontSize: 10, color: "#9ca3af" }}>
            {formatDate(task.deadline)}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ── New board modal ───────────────────────────────────────────────────────────
function NewBoardModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { addBoard } = useTaskStore();
  const [title, setTitle] = useState("");

  const handleCreate = () => {
    const t = title.trim();
    if (!t) return;
    addBoard(t);
    setTitle("");
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent presentationStyle="overFullScreen">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "center",
            paddingHorizontal: 24,
          }}
        >
          <View style={{ backgroundColor: "#fff", borderRadius: 20, padding: 24 }}>
            <Text
              style={{ fontSize: 18, fontWeight: "800", color: "#111827", marginBottom: 16 }}
            >
              New Board
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Board name"
              placeholderTextColor="#9ca3af"
              style={{
                borderWidth: 1.5,
                borderColor: "#e5e7eb",
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 12,
                fontSize: 15,
                color: "#111827",
                backgroundColor: "#f9fafb",
                marginBottom: 16,
              }}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleCreate}
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={onClose}
                style={{
                  flex: 1,
                  paddingVertical: 13,
                  borderRadius: 12,
                  alignItems: "center",
                  backgroundColor: "#f3f4f6",
                }}
              >
                <Text style={{ fontWeight: "700", color: "#6b7280" }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleCreate}
                style={{
                  flex: 1,
                  paddingVertical: 13,
                  borderRadius: 12,
                  alignItems: "center",
                  backgroundColor: "#6366f1",
                }}
              >
                <Text style={{ fontWeight: "700", color: "#fff" }}>Create</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Drag state ────────────────────────────────────────────────────────────────
interface DragState {
  task: Task;
  /** Column the ghost is currently hovering over. */
  targetColumn: TaskStatus | null;
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function BoardsScreen() {
  const { boards, tasks, activeBoardId, setActiveBoard, currentUser, moveTask } =
    useTaskStore();

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showBoardModal, setShowBoardModal] = useState(false);

  // ── Drag & drop state ───────────────────────────────────────────────────────
  // Shared values for ghost position — updated on the UI thread for 60 fps smoothness.
  const ghostX = useSharedValue(0);
  const ghostY = useSharedValue(0);

  // JS state — only for which task is dragging & which column is the target.
  // These update infrequently (drag start/end + column boundary crossings).
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  dragRef.current = drag;

  // Track horizontal scroll offset so column positions can be computed.
  const scrollOffsetRef = useRef(0);
  // Track the horizontal ScrollView's left edge on screen (measured on layout).
  const scrollViewLeftRef = useRef(0);
  const scrollViewRef = useRef<ScrollView>(null);
  /** Wrapper View ref used to measure the ScrollView's absolute screen position. */
  const scrollWrapperRef = useRef<View>(null);

  // ── Ghost animated style ────────────────────────────────────────────────────
  const ghostStyle = useAnimatedStyle(() => ({
    position: "absolute",
    left: ghostX.value,
    top: ghostY.value,
    zIndex: 9999,
    // Show only while dragging — controlled via the `drag` JS state through
    // conditional rendering in JSX, not here, to keep the worklet lightweight.
  }));

  // ── Drag callbacks ──────────────────────────────────────────────────────────
  const handleDragStart = useCallback(
    (payload: DragStartPayload) => {
      const task = tasks.find((t) => t.id === payload.taskId);
      if (!task) return;
      const newDrag: DragState = { task, targetColumn: task.status };
      setDrag(newDrag);
    },
    [tasks]
  );

  const handleDragMove = useCallback((absoluteX: number) => {
    const col = getTargetColumn(
      absoluteX,
      scrollOffsetRef.current,
      scrollViewLeftRef.current
    );
    // Only call setDrag (re-render) when the target column actually changes.
    setDrag((prev) => {
      if (!prev || prev.targetColumn === col) return prev;
      return { ...prev, targetColumn: col };
    });
  }, []);

  const handleDragEnd = useCallback(
    (absoluteX: number) => {
      const currentDrag = dragRef.current;
      if (currentDrag) {
        const col = getTargetColumn(
          absoluteX,
          scrollOffsetRef.current,
          scrollViewLeftRef.current
        );
        if (col && col !== currentDrag.task.status) {
          moveTask(currentDrag.task.id, col);
        }
      }
      setDrag(null);
    },
    [moveTask]
  );

  // ── Render ──────────────────────────────────────────────────────────────────
  const boardTasks = tasks.filter((t) => t.boardId === activeBoardId);
  const totalDone = boardTasks.filter((t) => t.status === "done").length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      {/* ── Header ── */}
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View>
            <Text style={{ fontSize: 12, color: "#9ca3af", fontWeight: "500" }}>
              Welcome back,
            </Text>
            <Text
              style={{
                fontSize: 22,
                fontWeight: "900",
                color: "#111827",
                letterSpacing: -0.5,
              }}
            >
              {currentUser || "Taskmaster"}
            </Text>
          </View>
          <Pressable
            onPress={() => setShowTaskModal(true)}
            style={{
              backgroundColor: "#6366f1",
              width: 46,
              height: 46,
              borderRadius: 23,
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#6366f1",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </Pressable>
        </View>

        {/* Board selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: 16 }}
          contentContainerStyle={{ gap: 8, paddingRight: 4 }}
        >
          {boards.map((board) => (
            <Pressable
              key={board.id}
              onPress={() => setActiveBoard(board.id)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor:
                  activeBoardId === board.id ? board.color : "#f1f5f9",
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 13,
                  color: activeBoardId === board.id ? "#fff" : "#475569",
                }}
              >
                {board.title}
              </Text>
            </Pressable>
          ))}

          <Pressable
            onPress={() => setShowBoardModal(true)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: "#f1f5f9",
              borderWidth: 1.5,
              borderColor: "#cbd5e1",
              borderStyle: "dashed",
            }}
          >
            <Ionicons name="add" size={14} color="#94a3b8" />
            <Text style={{ fontSize: 13, color: "#94a3b8", fontWeight: "700" }}>
              Board
            </Text>
          </Pressable>
        </ScrollView>

        {/* Stats */}
        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 10, gap: 12 }}
        >
          <Text style={{ fontSize: 12, color: "#94a3b8" }}>
            {boardTasks.length} task{boardTasks.length !== 1 ? "s" : ""}
          </Text>
          {boardTasks.length > 0 && (
            <>
              <Text style={{ fontSize: 12, color: "#cbd5e1" }}>•</Text>
              <Text style={{ fontSize: 12, color: "#22c55e", fontWeight: "600" }}>
                {totalDone} done
              </Text>
              <Text style={{ fontSize: 12, color: "#cbd5e1" }}>•</Text>
              <Text style={{ fontSize: 12, color: "#94a3b8" }}>
                {boardTasks.length - totalDone} remaining
              </Text>
            </>
          )}
        </View>

        {/* Drag hint */}
        {boardTasks.length > 0 && !drag && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              marginTop: 6,
            }}
          >
            <Ionicons name="hand-left-outline" size={11} color="#cbd5e1" />
            <Text style={{ fontSize: 11, color: "#cbd5e1" }}>
              Hold a card to drag it between columns
            </Text>
          </View>
        )}
      </View>

      {/* ── Kanban columns ── */}
      {/* Wrapper View — used to measure the ScrollView's absolute left edge on screen */}
      <View
        ref={scrollWrapperRef}
        style={{ flex: 1 }}
        onLayout={() => {
          scrollWrapperRef.current?.measureInWindow((x: number) => {
            scrollViewLeftRef.current = x;
          });
        }}
      >
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: COLUMN_PADDING_X,
          paddingBottom: 20,
          gap: COLUMN_GAP,
        }}
        style={{ flex: 1 }}
        scrollEnabled={!drag}
        onScroll={(e) => {
          scrollOffsetRef.current = e.nativeEvent.contentOffset.x;
        }}
        scrollEventThrottle={16}
      >
        {COLUMNS.map((col) => {
          const colTasks = boardTasks.filter((t) => t.status === col.status);
          const isDropTarget = drag !== null && drag.targetColumn === col.status;
          const isDroppingFromHere =
            drag !== null && drag.task.status === col.status;

          return (
            <View
              key={col.status}
              style={{
                width: COLUMN_WIDTH,
                backgroundColor: "#fff",
                borderRadius: 18,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
                elevation: 2,
                overflow: "hidden",
                // Highlight the column that the ghost is hovering over
                borderWidth: isDropTarget ? 2 : 0,
                borderColor: isDropTarget ? col.color : "transparent",
              }}
            >
              {/* Column header */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 14,
                  paddingVertical: 14,
                  borderBottomWidth: 1,
                  borderBottomColor: isDropTarget ? col.color + "30" : "#f8fafc",
                  backgroundColor: isDropTarget ? col.color + "08" : "#fff",
                  gap: 8,
                }}
              >
                <Ionicons name={col.icon} size={18} color={col.color} />
                <Text
                  style={{
                    fontWeight: "700",
                    fontSize: 14,
                    color: "#1e293b",
                    flex: 1,
                  }}
                >
                  {col.label}
                </Text>
                <View
                  style={{
                    backgroundColor: col.color + "20",
                    paddingHorizontal: 9,
                    paddingVertical: 3,
                    borderRadius: 12,
                    minWidth: 26,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{ fontSize: 12, fontWeight: "800", color: col.color }}
                  >
                    {colTasks.length}
                  </Text>
                </View>
              </View>

              {/* Drop zone indicator */}
              {isDropTarget && !isDroppingFromHere && (
                <View
                  style={{
                    marginHorizontal: 12,
                    marginTop: 10,
                    paddingVertical: 10,
                    borderRadius: 10,
                    borderWidth: 2,
                    borderStyle: "dashed",
                    borderColor: col.color + "60",
                    alignItems: "center",
                    backgroundColor: col.color + "08",
                    gap: 4,
                  }}
                >
                  <Ionicons name="arrow-down-circle-outline" size={20} color={col.color} />
                  <Text
                    style={{ fontSize: 11, color: col.color, fontWeight: "700" }}
                  >
                    Drop here
                  </Text>
                </View>
              )}

              {/* Task cards */}
              <ScrollView
                style={{ maxHeight: 520, padding: 12 }}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
                scrollEnabled={!drag}
              >
                {colTasks.map((task) => (
                  <DraggableCard
                    key={task.id}
                    task={task}
                    ghostX={ghostX}
                    ghostY={ghostY}
                    isDraggingThis={drag?.task.id === task.id}
                    onDragStart={handleDragStart}
                    onDragMove={handleDragMove}
                    onDragEnd={handleDragEnd}
                  />
                ))}

                {colTasks.length === 0 && !isDropTarget && (
                  <View
                    style={{
                      paddingVertical: 40,
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Ionicons name="file-tray-outline" size={36} color="#e2e8f0" />
                    <Text style={{ fontSize: 12, color: "#cbd5e1" }}>
                      No tasks here
                    </Text>
                  </View>
                )}

                {/* Add task shortcut */}
                {!drag && (
                  <Pressable
                    onPress={() => setShowTaskModal(true)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      paddingVertical: 10,
                      paddingHorizontal: 4,
                      marginTop: 4,
                    }}
                  >
                    <Ionicons name="add-circle-outline" size={16} color="#cbd5e1" />
                    <Text style={{ fontSize: 13, color: "#cbd5e1" }}>Add task</Text>
                  </Pressable>
                )}
              </ScrollView>
            </View>
          );
        })}
      </ScrollView>
      </View>

      {/* ── Floating ghost card (rendered above columns) ── */}
      {drag && (
        <Animated.View pointerEvents="none" style={ghostStyle}>
          <GhostCard task={drag.task} />
        </Animated.View>
      )}

      <CreateTaskModal
        visible={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        initialBoardId={activeBoardId}
      />
      <NewBoardModal visible={showBoardModal} onClose={() => setShowBoardModal(false)} />
    </SafeAreaView>
  );
}
