import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Store } from './hooks/useStore';
import Layout from './layouts/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Matches from './pages/Matches';
import Teams from './pages/Teams';
import Stadiums from './pages/Stadiums';
import Bookings from './pages/Bookings';
import Customers from './pages/Customers';
import Seats from './pages/Seats';
import Pricing from './pages/Pricing';
import Reports from './pages/Reports';
import Activity from './pages/Activity';
import Book from './pages/Book';
import './index.css';

const pages = {
  matches: Matches,
  teams: Teams,
  stadiums: Stadiums,
  seats: Seats,
  bookings: Bookings,
  customers: Customers,
  pricing: Pricing,
  reports: Reports,
  activity: Activity,
};

createRoot(document.getElementById('root')).render(
  <Store>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/book" element={<Book />} />
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          {Object.entries(pages).map(([path, Component]) => (
            <Route key={path} path={path} element={<Component />} />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  </Store>
);
