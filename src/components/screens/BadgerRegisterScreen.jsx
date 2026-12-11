import BadgerAuthForm from '../helper/BadgerAuthForm';

export default function BadgerRegisterScreen(props) {
    return <BadgerAuthForm registering onSubmit={props.handleSignup} onSwitch={() => props.setIsRegistering(false)} />;
}
