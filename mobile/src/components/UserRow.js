import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';

export default function UserRow({ user, onPress }) {
  return (
    <TouchableOpacity onPress={() => onPress(user)} style={styles.container}>
      <View style={styles.left}>
        {user.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarLetter}>{(user.name || '?')[0].toUpperCase()}</Text>
          </View>
        )}
      </View>
      <View style={styles.middle}>
        <Text numberOfLines={1} style={styles.name}>{user.name}</Text>
        <Text numberOfLines={1} style={styles.preview}>{user.lastMessage ? user.lastMessage.text : 'No messages yet'}</Text>
      </View>
      <View style={styles.right}>
        <View style={[styles.statusDot, user.online ? styles.online : styles.offline]} />
        <Text style={styles.time}>{user.lastMessage ? new Date(user.lastMessage.createdAt).toLocaleTimeString() : ''}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', padding: 12, alignItems: 'center', borderBottomWidth: 0.5, borderColor: '#eee' },
  left: { marginRight: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  avatarPlaceholder: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#ddd', alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { fontWeight: '700', fontSize: 18 },
  middle: { flex: 1 },
  name: { fontWeight: '600' },
  preview: { color: '#666', marginTop: 4 },
  right: { alignItems: 'flex-end' },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 6 },
  online: { backgroundColor: '#2ecc71' },
  offline: { backgroundColor: '#bbb' },
  time: { fontSize: 11, color: '#999' }
});
