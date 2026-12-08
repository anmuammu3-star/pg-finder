import { Bell, Building2, CheckCheck, Quote, X } from 'lucide-react-native';
import React from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EmptyState } from '@/components/ui/EmptyState';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { InAppNotification } from '@/types';
import { formatRelativeDate } from '@/utils/formatting';

interface NotificationsModalProps {
  visible: boolean;
  notifications: InAppNotification[];
  onMarkAllRead: () => void;
  onPressItem: (item: InAppNotification) => void;
  onClose: () => void;
}

export function NotificationsModal({
  visible,
  notifications,
  onMarkAllRead,
  onPressItem,
  onClose,
}: NotificationsModalProps) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>Notifications</Text>
          <View style={styles.headerRight}>
            <Pressable onPress={onMarkAllRead} style={styles.markBtn}>
              <CheckCheck size={16} color={Palette.forest} />
              <Text style={styles.markText}>Mark read</Text>
            </Pressable>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={Palette.textPrimary} />
            </Pressable>
          </View>
        </View>

        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon={<Bell size={28} color={Palette.forest} />}
              title="All caught up"
              subtitle="New PG alerts and daily motivational quotes will appear here."
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => onPressItem(item)}
              style={[styles.row, !item.read && styles.rowUnread]}
            >
              <View style={styles.iconWrap}>
                {item.type === 'daily_quote' ? (
                  <Quote size={18} color={Palette.forest} />
                ) : (
                  <Building2 size={18} color={Palette.forest} />
                )}
              </View>
              <View style={styles.rowBody}>
                <View style={styles.rowTop}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.timeText}>
                    {formatRelativeDate(item.createdAt)}
                  </Text>
                </View>
                <Text style={styles.rowSubtitle}>{item.body}</Text>
              </View>
            </Pressable>
          )}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    backgroundColor: Palette.white,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  title: {
    ...Typography.h2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  markBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Palette.forestTint,
  },
  markText: {
    fontSize: 12,
    fontWeight: '600',
    color: Palette.forest,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    backgroundColor: Palette.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: Palette.white,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  rowUnread: {
    borderColor: Palette.forestMuted,
    backgroundColor: '#F5FAF7',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.forestTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  rowTitle: {
    ...Typography.bodyMedium,
    fontWeight: '600',
    flex: 1,
  },
  timeText: {
    fontSize: 11,
    color: Palette.textMuted,
  },
  rowSubtitle: {
    ...Typography.caption,
    color: Palette.textSecondary,
    marginTop: 4,
  },
});
