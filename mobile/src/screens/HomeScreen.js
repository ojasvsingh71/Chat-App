import React, { useContext, useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, Text } from 'react-native';
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { user, token } = useContext(AuthContext);
  const [users, setUsers] = useState([]);

  useEffect(()=> {
    if(!token) return;
    api.get('/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setUsers(res.data))
      .catch(err => console.error(err));
  }, [token]);

  return (
    <View style={{ flex:1 }}>
      <FlatList
        data={users}
        keyExtractor={i => i._id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={async ()=> {
            const res = await api.post('/conversations/between', { otherUserId: item._id }, { headers: { Authorization: `Bearer ${token}` } });
            const conversationId = res.data._id;
            navigation.navigate('Chat', { conversationId, otherUser: item });
          }}>
            <View style={{ padding:12 }}>
              <Text>{item.name} {item.online ? '●' : ''}</Text>
              <Text numberOfLines={1}>{item.lastMessage ? item.lastMessage.text : 'No messages yet'}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}