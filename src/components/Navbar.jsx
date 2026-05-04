import { Link } from 'react-router-dom'
import { useSearch } from '../App'

export const APP_NAME = 'HobbyHub'

export default function Navbar() {
  const { query, setQuery } = useSearch()

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>{APP_NAME}</Link>

      <input
        style={styles.search}
        type="text"
        placeholder="Search posts..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div style={styles.links}>
        <Link to="/" style={styles.link}>Home</Link>
        <Link to="/create" style={styles.link}>Create New Post</Link>
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    background: '#1db89a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 2rem',
    height: '64px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
  },
  logo: {
    color: '#fff',
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 700,
    fontSize: '1.4rem',
    letterSpacing: '-0.5px',
  },
  search: {
    width: '380px',
    padding: '9px 20px',
    borderRadius: '999px',
    border: 'none',
    background: 'rgba(255,255,255,0.95)',
    fontSize: '0.95rem',
    outline: 'none',
    color: '#333',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  link: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: '0.95rem',
    fontWeight: 500,
  },
}
