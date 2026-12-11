// Only this emulator entry supplies fixtures; production App and API code are unchanged.
import { registerRootComponent } from 'expo';
import App from '../App';
const base = 'https://cs571api.cs.wisc.edu/rest/s26/hw9/';
const token = 'explicit-fixture-token';
let messages = [
 {id:1,title:'Welcome Alpha',content:'Alpha fixture body',poster:'other',created:'2026-03-23T12:00:00Z'},
 {id:2,title:'My existing post',content:'Owned fixture body',poster:'fixture',created:'2026-03-23T12:01:00Z'}
];
let reads = 0;
const realFetch = global.fetch;
global.fetch = async (url, options = {}) => {
 if (!String(url).startsWith(base)) return realFetch(url, options);
 const path = String(url).slice(base.length), method = options.method || 'GET';
 if (!options.headers['X-CS571-ID']) throw new Error('Missing API identity');
 if (options.credentials) throw new Error('Cookie credentials are forbidden');
 console.log('HW9_REQUEST', method, path, options.headers.Authorization || 'public');
 const reply = (status, data) => ({ok:status>=200&&status<300,status,json:async()=>data});
 const body = options.body ? JSON.parse(options.body) : {};
 if (options.body && options.headers['Content-Type'] !== 'application/json') throw new Error('Missing JSON header');
 if (path === 'chatrooms') return reply(200,['Alpha Room','Beta Room']);
 if (path === 'login' || path === 'register') {
  if (path === 'register' && body.username === 'taken') return reply(409,{msg:'The user already exists!'});
  if (body.username !== 'fixture' || body.pin !== '1234567') return reply(401,{msg:'Incorrect login, please try again.'});
  return reply(200,{user:{id:10,username:'fixture'},token});
 }
 if (path === 'whoami') {
  if (options.headers.Authorization !== 'Bearer '+token) throw new Error('SecureStore restoration token missing');
  console.log('HW9_RESTORED_TOKEN');
  return reply(200,{isLoggedIn:true,user:{id:10,username:'fixture'}});
 }
 if (method === 'GET' && path.startsWith('messages?chatroom=')) {
  reads++;
  const room=decodeURIComponent(path.split('chatroom=')[1]);
  if (room !== 'Alpha Room' && room !== 'Beta Room') throw new Error('Invalid room');
  console.log('HW9_MESSAGES_READ',room,reads);
  return reply(200,{messages:room==='Alpha Room'?messages:[{id:3,title:'Welcome Beta',content:'Beta fixture body',poster:'other',created:'2026-03-23T12:00:00Z'}]});
 }
 if (options.headers.Authorization !== 'Bearer '+token) throw new Error('Stored JWT required for mutation');
 if (method === 'POST' && path === 'messages?chatroom=Alpha%20Room') {
  if (!body.title || !body.content) throw new Error('Empty post');
  messages=[{id:4,poster:'fixture',created:'2026-03-23T12:05:00Z',...body},...messages];
  console.log('HW9_POST_CREATED'); return reply(200,{id:4,msg:'Successfully posted message!'});
 }
 if (method === 'DELETE' && path === 'messages?id=4') {
  messages=messages.filter(m=>m.id!==4); console.log('HW9_POST_DELETED'); return reply(200,{msg:'Successfully deleted message!'});
 }
 throw new Error('Unexpected fixture request '+method+' '+path);
};
registerRootComponent(App);
