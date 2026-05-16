import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTaskStore } from '@/store/taskStore';
import { TaskCard } from '@/components/TaskCard';
import { CreateTaskModal } from '@/components/CreateTaskModal';
import { Task } from '@/types';

type FilterMode = 'all' | 'mine';

interface SectionHeader {
  type: 'header';
  key: string;
  label: string;
  iconName: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  count: number;
}
interface SectionTask {
  type: 'task';
  task: Task;
}
type ListItem = SectionHeader | SectionTask;

const SECTION_META: {
  key: string;
  label: string;
  iconName: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}[] = [
  { key: 'overdue', label: 'Overdue', iconName: 'alert-circle', color: '#dc2626' },
  { key: 'today', label: 'Due Today', iconName: 'alarm', color: '#ea580c' },
  { key: 'week', label: 'This Week', iconName: 'calendar', color: '#ca8a04' },
  { key: 'later', label: 'Later', iconName: 'calendar-outline', color: '#2563eb' },
  { key: 'done', label: 'Completed', iconName: 'checkmark-circle', color: '#16a34a' },
];

function groupAndSort(tasks: Task[]): ListItem[] {
  const oneDay = 86_400_000;
  const now = Date.now();

  const overdue: Task[] = [];
  const today: Task[] = [];
  const thisWeek: Task[] = [];
  const later: Task[] = [];
  const done: Task[] = [];

  for (const task of tasks) {
    if (task.status === 'done') { done.push(task); continue; }
    const diff = new Date(task.deadline).getTime() - now;
    if (diff < 0) overdue.push(task);
    else if (diff < oneDay) today.push(task);
    else if (diff < 7 * oneDay) thisWeek.push(task);
    else later.push(task);
  }

  const byDeadline = (a: Task, b: Task) =>
    new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  [overdue, today, thisWeek, later, done].forEach((g) => g.sort(byDeadline));

  const buckets = [overdue, today, thisWeek, later, done];
  const items: ListItem[] = [];

  SECTION_META.forEach((meta, i) => {
    const bucket = buckets[i];
    if (bucket.length === 0) return;
    items.push({ type: 'header', ...meta, count: bucket.length });
    bucket.forEach((task) => items.push({ type: 'task', task }));
  });

  return items;
}

export default function ListScreen() {
  const { tasks, currentUser } = useTaskStore();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<FilterMode>('all');

  const filtered = useMemo(
    () => (filter === 'mine' ? tasks.filter((t) => t.assignee === currentUser) : tasks),
    [tasks, filter, currentUser]
  );

  const items = useMemo(() => groupAndSort(filtered), [filtered]);

  const completedCount = filtered.filter((t) => t.status === 'done').length;
  const totalCount = filtered.length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 14 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: '900', color: '#111827', letterSpacing: -0.5 }}>
            All Tasks
          </Text>
          <Pressable
            onPress={() => setShowModal(true)}
            style={{
              backgroundColor: '#6366f1',
              width: 46,
              height: 46,
              borderRadius: 23,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#6366f1',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </Pressable>
        </View>

        {/* Progress bar */}
        {totalCount > 0 && (
          <View style={{ marginBottom: 14 }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}
            >
              <Text style={{ fontSize: 12, color: '#6b7280' }}>Overall progress</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#22c55e' }}>
                {completedCount}/{totalCount} done
              </Text>
            </View>
            <View
              style={{ height: 6, backgroundColor: '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}
            >
              <View
                style={{
                  height: 6,
                  backgroundColor: '#22c55e',
                  borderRadius: 3,
                  width: `${Math.round(progress * 100)}%`,
                }}
              />
            </View>
          </View>
        )}

        {/* Filter chips */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {(['all', 'mine'] as FilterMode[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 7,
                borderRadius: 20,
                backgroundColor: filter === f ? '#6366f1' : '#f1f5f9',
              }}
            >
              <Text
                style={{
                  fontWeight: '700',
                  fontSize: 13,
                  color: filter === f ? '#fff' : '#475569',
                }}
              >
                {f === 'all' ? 'All Tasks' : 'My Tasks'}
              </Text>
            </Pressable>
          ))}
          <Text style={{ fontSize: 12, color: '#94a3b8', marginLeft: 'auto' }}>
            {filtered.length} task{filtered.length !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={items}
        keyExtractor={(item, idx) =>
          item.type === 'header' ? `header-${item.key}` : `task-${item.task.id}-${idx}`
        }
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 20,
                  marginBottom: 10,
                  gap: 8,
                }}
              >
                <Ionicons name={item.iconName} size={14} color={item.color} />
                <Text style={{ fontSize: 13, fontWeight: '800', color: item.color }}>
                  {item.label}
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: item.color + '28' }} />
                <View
                  style={{
                    backgroundColor: item.color + '18',
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 10,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: item.color }}>
                    {item.count}
                  </Text>
                </View>
              </View>
            );
          }
          return <TaskCard task={item.task} />;
        }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 80, gap: 12 }}>
            <Ionicons name="checkmark-circle" size={64} color="#d1fae5" />
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#111827' }}>All clear!</Text>
            <Text style={{ fontSize: 14, color: '#9ca3af' }}>
              {filter === 'mine' ? 'No tasks assigned to you.' : 'No tasks yet. Add one!'}
            </Text>
            <Pressable
              onPress={() => setShowModal(true)}
              style={{
                marginTop: 8,
                backgroundColor: '#6366f1',
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>Add First Task</Text>
            </Pressable>
          </View>
        }
      />

      <CreateTaskModal visible={showModal} onClose={() => setShowModal(false)} />
    </SafeAreaView>
  );
}
