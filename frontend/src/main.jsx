import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import Home from './Component/Home/Home.jsx';
import Login from './Component/Login/Login.jsx';
import Signup from './Component/Signup/Signup.jsx';
import Houses from './Component/Houses/Houses.jsx';
import Listing from './Component/Listing/Listing.jsx';
import Contact from './Component/Contactus/Contact.jsx';
import MyBookings from './Component/MyBookings/MyBookings.jsx';
import MyProperties from './Component/MyProperties/MyProperties.jsx';
import PropertyDetail from './Component/PropertyDetail/PropertyDetail.jsx';
import Profile from './Component/Profile/Profile.jsx';
import Usercontext from './Context/Usercontext.jsx';

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<App />}>
      <Route index element={<Home />} />
      <Route path="Login" element={<Login />} />
      <Route path="Signup" element={<Signup />} />
      <Route path="Houses" element={<Houses />} />
      <Route path="Listing" element={<Listing />} />
      <Route path="Listing/:id" element={<Listing />} />
      <Route path="property/:id" element={<PropertyDetail />} />
      <Route path="MyBookings" element={<MyBookings />} />
      <Route path="MyProperties" element={<MyProperties />} />
      <Route path="Profile" element={<Profile />} />
      <Route path="Contact" element={<Contact />} />
    </Route>
  )
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Usercontext>
      <RouterProvider router={router} />
    </Usercontext>
  </StrictMode>
);
