import BadgerAuthForm from '../helper/BadgerAuthForm';

export default function BadgerLoginScreen(props) {
    return <BadgerAuthForm onSubmit={props.handleLogin} onSwitch={() => props.setIsRegistering(true)} onGuest={props.handleGuest} />;
}
