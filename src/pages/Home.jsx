import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../superbaseClient'
import { useSearch } from '../App'

//  how long ago was this post created?
function timeAgo(timestamp) {
  const now = new Date()
  const then = new Date(timestamp)
  const diffMs = now - then
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)

  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
  return `${diffWeeks} week${diffWeeks !== 1 ? 's' : ''} ago`
}

export default function Home() {
  const [posts, setPosts] = useState([])
  const [orderBy, setOrderBy] = useState('created_at') // 'created_at' or 'upvotes'
  const [loading, setLoading] = useState(true)
  const { query } = useSearch()

  // Fetch posts whenever the sort order changes
  useEffect(() => {
    fetchPosts()
  }, [orderBy])

  async function fetchPosts() {
    setLoading(true)
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order(orderBy, { ascending: false })

    if (error) {
      console.error('Error fetching posts:', error)
    } else {
      setPosts(data)
    }
    setLoading(false)
  }

  // Filter posts by search query (client-side)
  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div style={styles.page}>
      {/* Sort buttons */}
      <div style={styles.sortBar}>
        <span style={styles.sortLabel}>Order by:</span>
        <button
          style={orderBy === 'created_at' ? styles.btnActive : styles.btn}
          onClick={() => setOrderBy('created_at')}
        >
          Newest
        </button>
        <button
          style={orderBy === 'upvotes' ? styles.btnActive : styles.btn}
          onClick={() => setOrderBy('upvotes')}
        >
          Most Popular
        </button>
      </div>

      {/* Post feed */}
      {loading ? (
        <p style={styles.empty}>Loading posts...</p>
      ) : filteredPosts.length === 0 ? (
        <p style={styles.empty}>
          {query ? `No posts matching "${query}"` : 'No posts yet — be the first to post!'}
        </p>
      ) : (
        <div style={styles.feed}>
          {filteredPosts.map((post) => (
            <Link to={`/post/${post.id}`} key={post.id} style={{ textDecoration: 'none' }}>
              <div style={styles.card}>
                <p style={styles.timestamp}>Posted {timeAgo(post.created_at)}</p>
                <h2 style={styles.title}>{post.title}</h2>
                <p style={styles.upvotes}>{post.upvotes ?? 0} upvotes</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  page: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '2rem 1.5rem',
  },
  sortBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  sortLabel: {
    fontSize: '0.95rem',
    color: '#555',
    fontWeight: 500,
  },
  btn: {
    padding: '6px 18px',
    borderRadius: '6px',
    border: '2px solid #1db89a',
    background: 'transparent',
    color: '#1db89a',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  btnActive: {
    padding: '6px 18px',
    borderRadius: '6px',
    border: '2px solid #1db89a',
    background: '#1db89a',
    color: '#fff',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  feed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  card: {
    background: '#fff',
    borderRadius: '10px',
    padding: '1.5rem 2rem',
    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
    cursor: 'pointer',
    transition: 'box-shadow 0.2s, transform 0.15s',
    borderLeft: '4px solid transparent',
  },
  timestamp: {
    fontSize: '0.85rem',
    color: '#888',
    marginBottom: '0.5rem',
  },
  title: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#1a1a1a',
    marginBottom: '0.6rem',
    lineHeight: 1.3,
  },
  upvotes: {
    fontSize: '0.9rem',
    color: '#555',
  },
  empty: {
    textAlign: 'center',
    color: '#888',
    marginTop: '4rem',
    fontSize: '1rem',
  },
}
