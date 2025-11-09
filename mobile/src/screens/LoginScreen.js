import React, { useContext, useState } from 'react';
import { View, TextInput, Button, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ navigation }) {
  const { login, setToken, setUser } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const doLogin = async () => {
    try {
      const res = await login(email.trim(), password);
      // store token locally for persistence
      await AsyncStorage.setItem('token', res.data?.token || res.token || res.token);
      // AuthContext already sets user & token in our earlier code; ensure consistency:
      // In case login returned data differently:
      if (res.data) {
        setUser(res.data.user);
        setToken(res.data.token);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Login failed', err.response?.data?.message || err.message || 'Unknown error');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>
      <TextInput style={styles.input} placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <Button title="Login" onPress={doLogin} />
      <View style={styles.row}>
        <Text>Don't have an account?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}><Text style={styles.link}> Register</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, justifyContent:'center', padding:20 },
  title: { fontSize:24, marginBottom:20, textAlign:'center', fontWeight:'700' },
  input: { borderWidth:1, borderColor:'#ccc', padding:12, marginBottom:12, borderRadius:8 },
  row: { flexDirection:'row', justifyContent:'center', marginTop:12 },
  link: { color:'#4f93ff', fontWeight:'600' }
});
