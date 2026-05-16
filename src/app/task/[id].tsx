import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTaskStore } from '@/store/taskStore';
import { getDeadlineStyle, formatDate, formatDateTime } from '@/utils/deadline';
import { Priority, TaskStatus } from '@/types';

const PRIORITY_CFG: Record<Priority, { label: string; color: string; bg: string }> = {
  low: { label: 'Low', color: '#6b7280', bg: '#f3f4f6' },
  medium: { label: 'Medium', color: '#d97706', bg: '#fef3c7' },
  high: { label: 'High', color: '#dc2626', bg: '#fee2e2' },
};

const STATUS_CFG: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  'todo': { label: 'To Do', color: '#6b7280', bg: '#f3f4f6' },
  'in-progress': { label: 'In Progress', color: '#d97706', bg: '#fef3c7' },
  'done': { label: 'Done', color: '#22c55e', bg: '#f0fdf4' },
};

const STATUS_ORDER: TaskStatus[] = ['todo', 'in-progress', 'done'];

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, boards, updateTask, deleteTask, moveTask, addComment, currentUser } =
    useTaskStore();

  const task = tasks.find((t) => t.id === id);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium');
  const [deadline, setDeadline] = useState(
    task ? new Date(task.deadline).toISOString().split('T')[0] : ''
  );
  const [estimatedHours, setEstimatedHours] = useState(String(task?.estimatedHours ?? 1));
  const [assignee, setAssignee] = useState(task?.assignee ?? '');
  const [newComment, setNewComment] = useState('');
  const [saveError, setSaveError] = useState('');

  if (!task) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f8fafc',
          gap: 12,
        }}
      >
        <Ionicons name="search-outline" size={56} color="#d1d5db" />
        <Text style={{ fontSize: 16, color: '#374151', fontWeight: '700' }}>Task not found</Text>
        <Pressable
          onPress={() => router.back()}
          style={{
            paddingHorizontal: 20,
            paddingVertical: 10,
            backgroundColor: '#6366f1',
            borderRadius: 10,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '700' }}>Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const style = getDeadlineStyle(task);
  const board = boards.find((b) => b.id === task.boardId);

  const handleSave = () => {
    if (!title.trim()) { setSaveError('Title cannot be empty.'); return; }
    const parsed = new Date(deadline);
    updateTask(id, {
      title: title.trim(),
      description: description.trim(),
      priority,
      deadline: !isNaN(parsed.getTime()) ? parsed.toISOString() : task.deadline,
      estimatedHours: Math.max(0.5, parseFloat(estimatedHours) || task.estimatedHours),
      assignee: assignee.trim() || task.assignee,
    });
    setEditing(false);
    setSaveError('');
  };

  const handleCancelEdit = () => {
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setDeadline(new Date(task.deadline).toISOString().split('T')[0]);
    setEstimatedHours(String(task.estimatedHours));
    setAssignee(task.assignee);
    setSaveError('');
    setEditing(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      `Delete "${task.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => { deleteTask(id); router.back(); },
        },
      ]
    );
  };

  const handleAddComment = () => {
    const text = newComment.trim();
    if (!text) return;
    addComment(id, text);
    setNewComment('');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Top bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: '#fff',
            borderBottomWidth: 1,
            borderBottomColor: '#f1f5f9',
            gap: 8,
          }}
        >
          <Pressable
            onPress={() => router.back()}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: '#f1f5f9',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="chevron-back" size={20} color="#374151" />
          </Pressable>

          <Text
            style={{ flex: 1, fontWeight: '700', fontSize: 16, color: '#111827' }}
            numberOfLines={1}
          >
            Task Detail
          </Text>

          {editing ? (
            <>
              <Pressable
                onPress={handleCancelEdit}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 10,
                  backgroundColor: '#f1f5f9',
                }}
              >
                <Ionicons name="close" size={14} color="#6b7280" />
                <Text style={{ fontWeight: '700', color: '#6b7280', fontSize: 13 }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 10,
                  backgroundColor: '#22c55e',
                }}
              >
                <Ionicons name="checkmark" size={14} color="#fff" />
                <Text style={{ fontWeight: '700', color: '#fff', fontSize: 13 }}>Save</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                onPress={() => setEditing(true)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 10,
                  backgroundColor: '#6366f1',
                }}
              >
                <Ionicons name="pencil-outline" size={13} color="#fff" />
                <Text style={{ fontWeight: '700', color: '#fff', fontSize: 13 }}>Edit</Text>
              </Pressable>
              <Pressable
                onPress={handleDelete}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 10,
                  backgroundColor: '#fee2e2',
                }}
              >
                <Ionicons name="trash-outline" size={13} color="#dc2626" />
                <Text style={{ fontWeight: '700', color: '#dc2626', fontSize: 13 }}>Delete</Text>
              </Pressable>
            </>
          )}
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Deadline banner */}
          <View
            style={{
              backgroundColor: style.bgColor,
              borderLeftWidth: 5,
              borderLeftColor: style.borderColor,
              borderRadius: 14,
              padding: 16,
              marginBottom: 16,
            }}
          >
            {editing ? (
              <TextInput
                value={title}
                onChangeText={(t) => { setTitle(t); setSaveError(''); }}
                style={{
                  fontWeight: '800',
                  fontSize: 18,
                  color: '#111827',
                  borderBottomWidth: 1.5,
                  borderBottomColor: style.borderColor,
                  paddingBottom: 4,
                  marginBottom: 8,
                }}
                multiline
              />
            ) : (
              <Text
                style={{
                  fontWeight: '800',
                  fontSize: 18,
                  color: '#111827',
                  marginBottom: 8,
                  lineHeight: 26,
                }}
              >
                {task.title}
              </Text>
            )}

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <View
                style={{
                  backgroundColor: style.borderColor + '22',
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 8,
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '800', color: style.labelColor }}>
                  {style.label}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="calendar-outline" size={12} color={style.labelColor} />
                <Text style={{ fontSize: 12, color: style.labelColor }}>
                  {formatDate(task.deadline)}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="time-outline" size={12} color={style.labelColor} />
                <Text style={{ fontSize: 12, color: style.labelColor }}>
                  {task.estimatedHours}h est.
                </Text>
              </View>
            </View>
          </View>

          {/* Status row */}
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {STATUS_ORDER.map((s) => (
              <Pressable
                key={s}
                onPress={() => moveTask(id, s)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  alignItems: 'center',
                  backgroundColor: task.status === s ? STATUS_CFG[s].color : '#f1f5f9',
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: task.status === s ? '#fff' : '#6b7280',
                  }}
                >
                  {STATUS_CFG[s].label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Details card */}
          <View
            style={{
              backgroundColor: '#fff',
              borderRadius: 16,
              padding: 18,
              marginBottom: 16,
              gap: 16,
            }}
          >
            {/* Priority */}
            <View>
              <Text style={field.label}>PRIORITY</Text>
              {editing ? (
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(Object.keys(PRIORITY_CFG) as Priority[]).map((p) => (
                    <Pressable
                      key={p}
                      onPress={() => setPriority(p)}
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: 10,
                        alignItems: 'center',
                        backgroundColor: priority === p ? PRIORITY_CFG[p].color : '#f3f4f6',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '700',
                          color: priority === p ? '#fff' : PRIORITY_CFG[p].color,
                        }}
                      >
                        {PRIORITY_CFG[p].label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <View
                  style={{
                    alignSelf: 'flex-start',
                    backgroundColor: PRIORITY_CFG[task.priority].bg,
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                    borderRadius: 8,
                  }}
                >
                  <Text style={{ fontWeight: '700', color: PRIORITY_CFG[task.priority].color }}>
                    {PRIORITY_CFG[task.priority].label}
                  </Text>
                </View>
              )}
            </View>

            {/* Deadline */}
            <View>
              <Text style={field.label}>DEADLINE</Text>
              {editing ? (
                <TextInput
                  value={deadline}
                  onChangeText={setDeadline}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9ca3af"
                  style={field.input}
                  keyboardType="numbers-and-punctuation"
                />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="calendar-outline" size={15} color="#475569" />
                  <Text style={field.value}>{formatDate(task.deadline)}</Text>
                </View>
              )}
            </View>

            {/* Estimated hours */}
            <View>
              <Text style={field.label}>ESTIMATED HOURS</Text>
              {editing ? (
                <TextInput
                  value={estimatedHours}
                  onChangeText={setEstimatedHours}
                  keyboardType="decimal-pad"
                  style={field.input}
                  placeholderTextColor="#9ca3af"
                />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="time-outline" size={15} color="#475569" />
                  <Text style={field.value}>{task.estimatedHours}h</Text>
                </View>
              )}
            </View>

            {/* Assignee */}
            <View>
              <Text style={field.label}>ASSIGNEE</Text>
              {editing ? (
                <TextInput
                  value={assignee}
                  onChangeText={setAssignee}
                  style={field.input}
                  placeholderTextColor="#9ca3af"
                  placeholder="Name"
                />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: '#c7d2fe',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '800', color: '#4338ca' }}>
                      {task.assignee.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <Text style={field.value}>{task.assignee}</Text>
                </View>
              )}
            </View>

            {/* Board */}
            <View>
              <Text style={field.label}>BOARD</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: board?.color ?? '#6b7280',
                  }}
                />
                <Text style={field.value}>{board?.title ?? 'Unknown'}</Text>
              </View>
            </View>

            {/* Description */}
            <View>
              <Text style={field.label}>DESCRIPTION</Text>
              {editing ? (
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  placeholder="Add a description…"
                  placeholderTextColor="#9ca3af"
                  style={[field.input, { height: 88, textAlignVertical: 'top' }]}
                />
              ) : (
                <Text style={[field.value, !task.description && { color: '#d1d5db' }]}>
                  {task.description || 'No description'}
                </Text>
              )}
            </View>

            {saveError ? (
              <Text style={{ color: '#dc2626', fontSize: 13 }}>{saveError}</Text>
            ) : null}
          </View>

          {/* Created date */}
          <Text style={{ fontSize: 11, color: '#d1d5db', textAlign: 'right', marginBottom: 20 }}>
            Created {formatDate(task.createdAt)}
          </Text>

          {/* Activity / Comments */}
          <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Ionicons name="chatbubbles-outline" size={18} color="#374151" />
              <Text style={{ fontWeight: '800', fontSize: 16, color: '#111827' }}>
                Activity
              </Text>
              {task.comments.length > 0 && (
                <View
                  style={{
                    backgroundColor: '#e0e7ff',
                    paddingHorizontal: 7,
                    paddingVertical: 2,
                    borderRadius: 10,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#4338ca' }}>
                    {task.comments.length}
                  </Text>
                </View>
              )}
            </View>

            {task.comments.length === 0 && (
              <Text style={{ fontSize: 13, color: '#d1d5db', marginBottom: 16 }}>
                No comments yet. Be the first!
              </Text>
            )}

            {task.comments.map((comment) => (
              <View key={comment.id} style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: '#c7d2fe',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#4338ca' }}>
                    {comment.author.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}
                  >
                    <Text style={{ fontWeight: '700', fontSize: 13, color: '#374151' }}>
                      {comment.author}
                    </Text>
                    <Text style={{ fontSize: 10, color: '#9ca3af' }}>
                      {formatDateTime(comment.createdAt)}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 14, color: '#4b5563', lineHeight: 20 }}>
                    {comment.text}
                  </Text>
                </View>
              </View>
            ))}

            {/* Add comment */}
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', marginTop: 4 }}>
              <TextInput
                value={newComment}
                onChangeText={setNewComment}
                placeholder={`Comment as ${currentUser || 'you'}…`}
                placeholderTextColor="#9ca3af"
                style={{
                  flex: 1,
                  borderWidth: 1.5,
                  borderColor: '#e5e7eb',
                  borderRadius: 14,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  fontSize: 14,
                  color: '#111827',
                  backgroundColor: '#f9fafb',
                  maxHeight: 96,
                  textAlignVertical: 'top',
                }}
                multiline
                returnKeyType="send"
                onSubmitEditing={handleAddComment}
              />
              <Pressable
                onPress={handleAddComment}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: newComment.trim() ? '#6366f1' : '#e5e7eb',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons
                  name="send"
                  size={18}
                  color={newComment.trim() ? '#fff' : '#9ca3af'}
                />
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const field = {
  label: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: '#9ca3af',
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  value: {
    fontSize: 15,
    color: '#1e293b',
    fontWeight: '500' as const,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },
};
