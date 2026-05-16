import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useTaskStore } from '@/store/taskStore';
import { Priority, TaskStatus } from '@/types';

interface Props {
  visible: boolean;
  onClose: () => void;
  initialBoardId?: string;
  initialStatus?: TaskStatus;
}

const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: '#6b7280' },
  { value: 'medium', label: 'Medium', color: '#d97706' },
  { value: 'high', label: 'High', color: '#dc2626' },
];

const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

export function CreateTaskModal({ visible, onClose, initialBoardId, initialStatus = 'todo' }: Props) {
  const { boards, addTask, activeBoardId, currentUser } = useTaskStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [deadline, setDeadline] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [assignee, setAssignee] = useState('');
  const [boardId, setBoardId] = useState('');
  const [status, setStatus] = useState<TaskStatus>(initialStatus);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDeadline('');
      setEstimatedHours('');
      setAssignee(currentUser);
      setBoardId(initialBoardId || activeBoardId || boards[0]?.id || '');
      setStatus(initialStatus);
      setError('');
    }
  }, [visible]);

  const handleCreate = () => {
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    let deadlineISO: string;
    if (deadline.trim()) {
      const parsed = new Date(deadline.trim());
      if (isNaN(parsed.getTime())) {
        setError('Invalid date. Use YYYY-MM-DD format.');
        return;
      }
      deadlineISO = parsed.toISOString();
    } else {
      deadlineISO = new Date(Date.now() + 7 * 86_400_000).toISOString();
    }

    addTask({
      title: title.trim(),
      description: description.trim(),
      priority,
      deadline: deadlineISO,
      estimatedHours: Math.max(0.5, parseFloat(estimatedHours) || 1),
      status,
      assignee: assignee.trim() || currentUser || 'Unassigned',
      boardId: boardId || boards[0]?.id || '',
    });

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: '#fff',
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              maxHeight: '93%',
            }}
          >
            {/* Handle */}
            <View style={{ alignItems: 'center', paddingTop: 14, paddingBottom: 4 }}>
              <View style={{ width: 44, height: 4, backgroundColor: '#e5e7eb', borderRadius: 2 }} />
            </View>

            {/* Header */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 20,
                paddingTop: 8,
                paddingBottom: 16,
              }}
            >
              <Text style={{ flex: 1, fontSize: 20, fontWeight: '800', color: '#111827' }}>
                New Task
              </Text>
              <Pressable
                onPress={onClose}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: '#f3f4f6',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 16, color: '#6b7280', lineHeight: 18 }}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              style={{ paddingHorizontal: 20 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Title */}
              <Text style={s.label}>Title *</Text>
              <TextInput
                value={title}
                onChangeText={(t) => { setTitle(t); setError(''); }}
                placeholder="What needs to be done?"
                style={s.input}
                placeholderTextColor="#9ca3af"
                autoFocus
              />

              {/* Description */}
              <Text style={s.label}>Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Optional details…"
                style={[s.input, { height: 72, textAlignVertical: 'top' }]}
                multiline
                placeholderTextColor="#9ca3af"
              />

              {/* Priority */}
              <Text style={s.label}>Priority</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
                {PRIORITIES.map((p) => (
                  <Pressable
                    key={p.value}
                    onPress={() => setPriority(p.value)}
                    style={{
                      flex: 1,
                      paddingVertical: 9,
                      borderRadius: 10,
                      alignItems: 'center',
                      backgroundColor: priority === p.value ? p.color : '#f3f4f6',
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: '700',
                        fontSize: 13,
                        color: priority === p.value ? '#fff' : p.color,
                      }}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Deadline */}
              <Text style={s.label}>Deadline (YYYY-MM-DD)</Text>
              <TextInput
                value={deadline}
                onChangeText={(t) => { setDeadline(t); setError(''); }}
                placeholder="e.g. 2025-12-31  (default: 7 days)"
                style={s.input}
                placeholderTextColor="#9ca3af"
                keyboardType="numbers-and-punctuation"
              />

              {/* Estimated hours */}
              <Text style={s.label}>Estimated Hours</Text>
              <TextInput
                value={estimatedHours}
                onChangeText={setEstimatedHours}
                placeholder="e.g. 4  (default: 1)"
                style={s.input}
                keyboardType="decimal-pad"
                placeholderTextColor="#9ca3af"
              />

              {/* Assignee */}
              <Text style={s.label}>Assignee</Text>
              <TextInput
                value={assignee}
                onChangeText={setAssignee}
                placeholder="Who is responsible?"
                style={s.input}
                placeholderTextColor="#9ca3af"
              />

              {/* Board */}
              <Text style={s.label}>Board</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
                {boards.map((b) => (
                  <Pressable
                    key={b.id}
                    onPress={() => setBoardId(b.id)}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 10,
                      backgroundColor: boardId === b.id ? b.color : '#f3f4f6',
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: '700',
                        fontSize: 13,
                        color: boardId === b.id ? '#fff' : '#374151',
                      }}
                    >
                      {b.title}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Status */}
              <Text style={s.label}>Initial Status</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 24 }}>
                {STATUSES.map((st) => (
                  <Pressable
                    key={st.value}
                    onPress={() => setStatus(st.value)}
                    style={{
                      flex: 1,
                      paddingVertical: 9,
                      borderRadius: 10,
                      alignItems: 'center',
                      backgroundColor: status === st.value ? '#6366f1' : '#f3f4f6',
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: '700',
                        fontSize: 11,
                        color: status === st.value ? '#fff' : '#6b7280',
                      }}
                    >
                      {st.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Error */}
              {error ? (
                <Text style={{ color: '#dc2626', fontSize: 13, marginBottom: 12 }}>{error}</Text>
              ) : null}

              {/* Submit */}
              <Pressable
                onPress={handleCreate}
                style={{
                  backgroundColor: '#6366f1',
                  paddingVertical: 16,
                  borderRadius: 14,
                  alignItems: 'center',
                  marginBottom: 36,
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Create Task</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = {
  label: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#f9fafb',
    marginBottom: 18,
  },
};
