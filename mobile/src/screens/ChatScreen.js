import React, { useContext, useEffect, useState, useRef } from 'react';
import { View, FlatList, TextInput, Button, Text } from 'react-native';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';
import useSocket from '../hooks/useSocket';

export default function ChatScreen({ route }) {
  const { conversationId, otherUser } = route.params;
  const { user, token } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUsers, setTypingUsers] = useState({});
  const { sendMessage, startTyping, stopTyping, markRead } = useSocket(token,
    ({ conversationId: cid, message }) => {
      if (cid === conversationId) setMessages(prev => [...prev, message]);
    },
    (payload) => {
      // typing start/stop
      if (payload.from === otherUser._id) setTypingUsers(prev => ({ ...prev, [payload.from]: payload.event === 'start' ? true : false }));
    },
    ({ messageId }) => {
      // mark message as read in UI
      setMessages(prev => prev.map(m => m._id === messageId ? { ...m, read: true } : m));
    },
    (presence) => {}
  );

  useEffect(()=> {
    api.get(`/conversations/${conversationId}/messages`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setMessages(res.data))
      .catch(console.error);
  }, [conversationId]);

  const onSend = () => {
    if (!text.trim()) return;
    sendMessage({ conversationId, toUserId: otherUser._id, text });
    setText('');
  };

  return (
    <View style={{ flex:1 }}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item._id || item.createdAt}
        renderItem={({ item }) => <Text>{item.sender === user.id ? 'Me:' : otherUser.name}: {item.text} {item.read ? '✓' : item.delivered ? '✓✓' : ''}</Text>}
      />
      {typingUsers[otherUser._id] && <Text>{otherUser.name} is typing...</Text>}
      <TextInput value={text} onChangeText={t => { setText(t); startTyping({ conversationId, toUserId: otherUser._id }); /* debounce stopTyping */ }} />
      <Button title="Send" onPress={onSend} />
    </View>
  );
}