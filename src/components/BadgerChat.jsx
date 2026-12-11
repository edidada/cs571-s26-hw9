import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import { request } from './helper/api';
import BadgerChatroomScreen from './screens/BadgerChatroomScreen';
import BadgerRegisterScreen from './screens/BadgerRegisterScreen';
import BadgerLoginScreen from './screens/BadgerLoginScreen';
import BadgerLandingScreen from './screens/BadgerLandingScreen';
import BadgerLogoutScreen from './screens/BadgerLogoutScreen';
import BadgerConversionScreen from './screens/BadgerConversionScreen';

const ChatDrawer = createDrawerNavigator();
export default function App() {
    const [session, setSession] = useState(null);
    const [restoring, setRestoring] = useState(true);
    const [isRegistering, setIsRegistering] = useState(false);
    const [chatrooms, setChatrooms] = useState([]);
    const [roomsError, setRoomsError] = useState('');

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const token = await SecureStore.getItemAsync('badgerchat.jwt');
                if (token) {
                    const data = await request('whoami', { token });
                    if (data.isLoggedIn && active) setSession({ username: data.user.username });
                    else await SecureStore.deleteItemAsync('badgerchat.jwt');
                }
            } catch (err) { Alert.alert('Session unavailable', err.message); }
            finally { if (active) setRestoring(false); }
        })();
        return () => { active = false; };
    }, []);

    useEffect(() => {
        if (!session) return;
        let active = true;
        setRoomsError('');
        request('chatrooms').then(data => { if (active) setChatrooms(data); })
            .catch(err => { if (active) setRoomsError(err.message); });
        return () => { active = false; };
    }, [session]);

    async function authenticate(endpoint, username, pin) {
        try {
            const data = await request(endpoint, { method: 'POST', body: { username, pin } });
            await SecureStore.setItemAsync('badgerchat.jwt', data.token);
            setSession({ username: data.user.username });
        } catch (err) {
            Alert.alert(endpoint === 'login' ? 'Login failed' : 'Signup failed', err.status === 401 ? 'Incorrect login, please try again.' : err.message);
        }
    }

    async function leave(registering = false) {
        try {
            await SecureStore.deleteItemAsync('badgerchat.jwt');
            setIsRegistering(registering);
            setSession(null);
        } catch (err) { Alert.alert('Unable to leave', err.message); }
    }

    if (restoring) return <Text>Restoring your session...</Text>;
    if (!session) return isRegistering
        ? <BadgerRegisterScreen handleSignup={(u, p) => authenticate('register', u, p)} setIsRegistering={setIsRegistering} />
        : <BadgerLoginScreen handleLogin={(u, p) => authenticate('login', u, p)} setIsRegistering={setIsRegistering} handleGuest={() => setSession({ guest: true })} />;

    return <NavigationContainer>
        <ChatDrawer.Navigator>
            <ChatDrawer.Screen name="Landing">{() => <><BadgerLandingScreen />{roomsError ? <Text accessibilityRole="alert">{roomsError}</Text> : null}</>}</ChatDrawer.Screen>
            {chatrooms.map(chatroom => <ChatDrawer.Screen key={chatroom} name={chatroom}>
                {() => <BadgerChatroomScreen name={chatroom} session={session} />}
            </ChatDrawer.Screen>)}
            {session.guest
                ? <ChatDrawer.Screen name="Signup">{() => <BadgerConversionScreen onSignup={() => leave(true)} />}</ChatDrawer.Screen>
                : <ChatDrawer.Screen name="Logout">{() => <BadgerLogoutScreen onLogout={() => leave()} />}</ChatDrawer.Screen>}
        </ChatDrawer.Navigator>
    </NavigationContainer>;
}
