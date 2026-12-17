import './App.css';
import Nav from './Component/Nav/Nav';
import { Outlet } from 'react-router-dom';
import Footer from './Component/Footer/Footer';
export default function App() { return <><Nav/><Outlet/><Footer/></>; }
