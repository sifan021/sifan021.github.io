import { NavLink } from 'react-router-dom'
import { FolderIcon, PixelHeart } from './Icons.jsx'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/video', label: 'Video' },
  { to: '/music', label: 'Music' },
  { to: '/new-media', label: 'New Media' },
  { to: '/projects', label: 'Personal Projects' },
  { to: '/guestbook', label: 'Guestbook' },
]

export default function NavBar() {
  return (
    <nav className="nav-bar">
      {links.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <FolderIcon color="#f7e2a8" />
          <span>{label}</span>
        </NavLink>
      ))}
      <div className="nav-hearts">
        <PixelHeart />
        <PixelHeart />
        <PixelHeart />
      </div>
    </nav>
  )
}
