import React from 'react';
import { NavLink } from 'react-router-dom';
import Logo from './Logo';
import './Navbar.css';

const links = [
  { to: '/mood', label: 'Moods' },
  { to: '/books', label: 'Books' },
  { to: '/search', label: 'Search' },
  { to: '/library', label: 'Library' },
];

const Navbar = () => {
  return (
    <header className="navbar glass">
      <NavLink to="/" className="brand" aria-label="Velvets home">
        <Logo size={30} text />
      </NavLink>

      <nav className="nav-links" aria-label="Main">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <span className="nav-spacer" aria-hidden="true" />
    </header>
  );
};

export default Navbar;