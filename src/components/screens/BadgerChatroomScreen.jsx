import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import BadgerChatMessage from '../helper/BadgerChatMessage';
import { request } from '../helper/api';

export default function BadgerChatroomScreen({ name, session }) {
    const [messages, setMessages] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [visible, setVisible] = useState(false);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [busy, setBusy] = useState(false);
    const generation = useRef(0);
    useEffect(() => () => { generation.current++; }, []);

    const refresh = useCallback(async () => {
        const current = ++generation.current;
        setRefreshing(true);
        setError('');
        try {
            const data = await request('messages?chatroom=' + encodeURIComponent(name));
            if (current === generation.current) setMessages(data.messages);
        } catch (err) { if (current === generation.current) setError(err.message); }
        finally { if (current === generation.current) setRefreshing(false); }
    }, [name]);
    useFocusEffect(useCallback(() => { refresh(); return () => { generation.current++; }; }, [refresh]));

    async function mutate(method, id) {
        if (session.guest || busy) return;
        setBusy(true);
        try {
            const token = await SecureStore.getItemAsync('badgerchat.jwt');
            if (!token) throw new Error('Your session has expired. Please log in again.');
            await request(method === 'POST' ? 'messages?chatroom=' + encodeURIComponent(name) : 'messages?id=' + encodeURIComponent(id), {
                method, token, ...(method === 'POST' ? { body: { title, content } } : {})
            });
            if (method === 'POST') { setVisible(false); setTitle(''); setContent(''); }
            Alert.alert(method === 'POST' ? 'Post created' : 'Post deleted', method === 'POST' ? 'Your post was successful!' : 'Your post was deleted.');
            await refresh();
        } catch (err) { Alert.alert('Request failed', err.message); }
        finally { setBusy(false); }
    }

    return <View style={{ flex: 1 }}>
        {error ? <Text accessibilityRole="alert">{error}</Text> : null}
        {!session.guest && <Button title="Create a post" onPress={() => setVisible(true)} />}
        <FlatList data={messages} keyExtractor={item => String(item.id)} refreshing={refreshing} onRefresh={refresh}
            ListEmptyComponent={<Text style={{ padding: 16 }}>{refreshing ? 'Loading messages...' : 'No messages yet.'}</Text>}
            renderItem={({ item }) => <View><BadgerChatMessage {...item} />
                {!session.guest && item.poster.toLowerCase() === session.username.toLowerCase()
                    ? <Button title={'Delete ' + item.title} disabled={busy} onPress={() => mutate('DELETE', item.id)} /> : null}
            </View>} />
        <Modal visible={visible} animationType="slide" onRequestClose={() => { if (!busy) setVisible(false); }}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modal}>
                <Text style={{ fontSize: 24 }}>Create a post in {name}</Text>
                <Text>Title</Text>
                <TextInput accessibilityLabel="Post title" value={title} onChangeText={setTitle} maxLength={128} style={styles.input} />
                <Text>Body</Text>
                <TextInput accessibilityLabel="Post body" value={content} onChangeText={setContent} maxLength={1024} multiline style={[styles.input, { minHeight: 120 }]} />
                <Button title="Create post" disabled={busy || !title.trim() || !content.trim()} onPress={() => mutate('POST')} />
                <Button title="Cancel" disabled={busy} onPress={() => { setVisible(false); setTitle(''); setContent(''); }} />
            </ScrollView>
        </Modal>
    </View>;
}
const styles = StyleSheet.create({
    modal: { flexGrow: 1, padding: 24, paddingTop: 50 },
    input: { borderWidth: 1, borderColor: '#777', padding: 12, marginVertical: 12 }
});
