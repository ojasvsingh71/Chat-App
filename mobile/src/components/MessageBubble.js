import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MessageBubble({ message, isMine }) {
  const containerStyle = isMine ? styles.mineContainer : styles.theirsContainer;
  const textStyle = isMine ? styles.mineText : styles.theirsText;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Text style={textStyle}>{message.text}</Text>
      <Text style={styles.meta}>
        {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        {isMine ? (message.read ? ' ✓✓' : (message.delivered ? ' ✓✓' : ' ✓')) : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { maxWidth: '80%', marginVertical: 6, padding: 8, borderRadius: 12, alignSelf: 'flex-start' },
  mineContainer: { backgroundColor: '#4f93ff', alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  theirsContainer: { backgroundColor: '#eee', alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  mineText: { color: '#fff' },
  theirsText: { color: '#000' },
  meta: { fontSize: 10, marginTop: 6, opacity: 0.8, alignSelf: 'flex-end' }
});
