import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Landing from './pages/Landing';
import Timeline from './pages/Timeline';
import HeroProfile from './pages/HeroProfile';
import Nominate from './pages/Nominate';
import Vote from './pages/Vote';
import Explore from './pages/Explore';
import Stats from './pages/Stats';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';

import { loadUser } from './store/slices/authSlice';

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadUser());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-dark-950 text-white flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/hero/:slug" element={<HeroProfile />} />
          <Route path="/nominate" element={<Nominate />} />
          <Route path="/vote" element={<Vote />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
