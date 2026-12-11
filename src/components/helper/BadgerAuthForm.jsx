import { useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

export default function BadgerAuthForm({ registering, onSubmit, onSwitch, onGuest }) {
    const [username, setUsername] = useState('');
    const [pin, setPin] = useState('');
    const [repeatedPin, setRepeatedPin] = useState('');
    const [busy, setBusy] = useState(false);

    async function submit() {
        if (!pin) return Alert.alert('Missing PIN', 'Please enter a pin');
        if (registering && pin !== repeatedPin) return Alert.alert('PIN mismatch', 'pins do not match');
        if (!/^\d{7}$/.test(pin)) return Alert.alert('Invalid PIN', 'a pin must be 7 digits');
        if (!username.trim()) return Alert.alert('Missing username', 'Please enter a username');
        setBusy(true);
        try { await onSubmit(username.trim(), pin); }
        finally { setBusy(false); }
    }

    const pinProps = { autoCapitalize: 'none', autoCorrect: false, keyboardType: 'number-pad', maxLength: 7, secureTextEntry: true, style: styles.input };
    return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
        <Text style={styles.heading}>{registering ? 'Join BadgerChat!' : 'BadgerChat Login'}</Text>
        <Text>Username</Text>
        <TextInput accessibilityLabel="Username" autoCapitalize="none" autoCorrect={false} value={username} onChangeText={setUsername} style={styles.input} />
        <Text>PIN</Text>
        <TextInput {...pinProps} accessibilityLabel="PIN" value={pin} onChangeText={setPin} />
        {registering && <><Text>Repeat PIN</Text><TextInput {...pinProps} accessibilityLabel="Repeat PIN" value={repeatedPin} onChangeText={setRepeatedPin} /></>}
        <Button color="crimson" title={registering ? 'Signup' : 'Login'} disabled={busy} onPress={submit} />
        <Button color="grey" title={registering ? 'Nevermind!' : 'Signup'} disabled={busy} onPress={onSwitch} />
        {!registering && <Button title="Continue As Guest" disabled={busy} onPress={onGuest} />}
    </ScrollView>;
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: 'white' },
    heading: { fontSize: 32, marginBottom: 24 },
    input: { borderWidth: 1, borderColor: '#777', borderRadius: 4, padding: 10, marginVertical: 10, minHeight: 44 }
});
