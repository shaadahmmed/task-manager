import React, { useCallback, useRef } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  SharedValue,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { COLUMN_WIDTH, GHOST_Y_OFFSET } from "@/constants/board";
import { Task } from "@/types";
import { TaskCard } from "./TaskCard";

export interface DragStartPayload {
  taskId: string;
  cardX: number;
  cardY: number;
  cardWidth: number;
  cardHeight: number;
}

interface Props {
  task: Task;
  /** Shared values owned by the parent — updated on the UI thread for smooth ghost movement. */
  ghostX: SharedValue<number>;
  ghostY: SharedValue<number>;
  isDraggingThis: boolean;
  onDragStart: (payload: DragStartPayload) => void;
  /** Called with the finger's absolute X every pan frame — used for column detection. */
  onDragMove: (absoluteX: number) => void;
  /** Called with the finger's absolute X when the gesture ends. */
  onDragEnd: (absoluteX: number) => void;
}

const HALF_COL = COLUMN_WIDTH / 2;
const LONG_PRESS_MS = 350;

export function DraggableCard({
  task,
  ghostX,
  ghostY,
  onDragStart,
  onDragMove,
  onDragEnd,
}: Props) {
  const viewRef = useRef<View>(null);
  const cardOpacity = useSharedValue(1);
  const cardScale = useSharedValue(1);

  // ── Stable callback refs so worklets never hold stale JS closures ──────────
  const taskRef = useRef(task);
  taskRef.current = task;

  const onDragStartRef = useRef(onDragStart);
  onDragStartRef.current = onDragStart;

  const onDragMoveRef = useRef(onDragMove);
  onDragMoveRef.current = onDragMove;

  const onDragEndRef = useRef(onDragEnd);
  onDragEndRef.current = onDragEnd;

  // Stable JS functions called from worklets via runOnJS ─────────────────────
  const stableMove = useCallback((absX: number) => {
    onDragMoveRef.current(absX);
  }, []);

  const stableEnd = useCallback((absX: number) => {
    onDragEndRef.current(absX);
  }, []);

  const measureAndStart = useCallback(() => {
    viewRef.current?.measureInWindow((x, y, width, height) => {
      // Set ghost to card's original screen position before the finger moves.
      ghostX.value = x;
      ghostY.value = y;
      onDragStartRef.current({
        taskId: taskRef.current.id,
        cardX: x,
        cardY: y,
        cardWidth: width,
        cardHeight: height,
      });
    });
  }, [ghostX, ghostY]);

  // ── Gestures ───────────────────────────────────────────────────────────────
  const longPress = Gesture.LongPress()
    .minDuration(LONG_PRESS_MS)
    .onStart(() => {
      // Fade out the original card while dragging.
      cardOpacity.value = withTiming(0.2, { duration: 200 });
      cardScale.value = withSpring(0.96);
      runOnJS(measureAndStart)();
    });

  const pan = Gesture.Pan()
    .activateAfterLongPress(LONG_PRESS_MS)
    .onUpdate((e) => {
      // Ghost position update runs on the UI thread → 60 fps, no JS lag.
      ghostX.value = e.absoluteX - HALF_COL;
      ghostY.value = e.absoluteY - GHOST_Y_OFFSET;
      // Column detection can happen on JS thread — called less frequently via runOnJS.
      runOnJS(stableMove)(e.absoluteX);
    })
    .onEnd((e) => {
      cardOpacity.value = withSpring(1);
      cardScale.value = withSpring(1);
      runOnJS(stableEnd)(e.absoluteX);
    })
    .onFinalize(() => {
      // Restore card if the gesture is cancelled for any reason.
      cardOpacity.value = withSpring(1);
      cardScale.value = withSpring(1);
    });

  const gesture = Gesture.Simultaneous(longPress, pan);

  const animStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={animStyle}>
        {/* Inner View used for measureInWindow — Animated.View ref gives layout coords. */}
        <View ref={viewRef}>
          <TaskCard task={task} />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
