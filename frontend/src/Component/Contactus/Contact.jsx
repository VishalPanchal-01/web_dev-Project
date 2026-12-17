import { useState } from 'react';
import { TbFileLike } from 'react-icons/tb';
import { apiRequest } from '../../api';
import './Contact.css';
export default function Contact() {
 const [form,setForm]=useState({name:'',email:'',message:''}); const [status,setStatus]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
 const submit=async e=>{e.preventDefault();setStatus('');setError('');setBusy(true);try{const d=await apiRequest('/contact',{method:'POST',body:JSON.stringify(form)});setStatus(d.message);setForm({name:'',email:'',message:''});}catch(err){setError(err.message);}finally{setBusy(false);}};
 return <main id="contact"><form onSubmit={submit}><span id="contacttitle">Get in touch</span>
 <p>Have a question about a stay or a listing? Send us a message and our team will be happy to help.</p>
 <div className="list"><label htmlFor="name1">Your name</label><input id="name1" name="name" autoComplete="name" maxLength="80" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
 <div className="list"><label htmlFor="mail">Email address</label><input id="mail" name="email" type="email" autoComplete="email" maxLength="254" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
 <div className="list"><label htmlFor="mess">Message</label><textarea id="mess" name="message" maxLength="2000" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} required/></div>
 {error&&<p role="alert">{error}</p>}{status&&<p role="status" aria-live="polite">{status}</p>}<button id="contactbtn" type="submit" disabled={busy}>{busy?'Sending…':<>Send message <TbFileLike/></>}</button></form></main>;
}
