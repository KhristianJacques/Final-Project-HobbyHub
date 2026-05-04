import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../superbaseClient'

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

export default function PostPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)

  useEffect(() => {
    fetchPost()
  }, [id])

  async function fetchPost() {
    setLoading(true)
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching post:', error)
    } else {
      setPost(data)
    }
    setLoading(false)
  }

  // ── UPVOTE ──────────────────────────────────────────────────────────────
  async function handleUpvote() {
    const newUpvotes = (post.upvotes ?? 0) + 1
    const { error } = await supabase
      .from('posts')
      .update({ upvotes: newUpvotes })
      .eq('id', id)

    if (!error) {
      setPost({ ...post, upvotes: newUpvotes })
    }
  }

  // ── ADD COMMENT ─────────────────────────────────────────────────────────
  async function handleAddComment() {
    if (!comment.trim()) return
    setSubmittingComment(true)

    const updatedComments = [...(Array.isArray(post.comments) ? post.comments : []), comment.trim()]
    const { error } = await supabase
      .from('posts')
      .update({ comments: updatedComments })
      .eq('id', id)

    if (!error) {
      setPost({ ...post, comments: updatedComments })
      setComment('')
    }
    setSubmittingComment(false)
  }

  // ── DELETE POST ──────────────────────────────────────────────────────────
  async function handleDelete() {
    const confirmed = window.confirm('Are you sure you want to delete this post?')
    if (!confirmed) return

    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (!error) {
      navigate('/')
    }
  }

  if (loading) return <p style={styles.empty}>Loading post...</p>
  if (!post) return <p style={styles.empty}>Post not found.</p>

  return (
    <div style={styles.page}>
      {/* Back link */}
      <Link to="/" style={styles.back}>← Back to feed</Link>

      <div style={styles.card}>
        {/* Timestamp */}
        <p style={styles.timestamp}>Posted {timeAgo(post.created_at)}</p>

        {/* Title */}
        <h1 style={styles.title}>{post.title}</h1>

        {/* Content */}
        {post.content && <p style={styles.content}>{post.content}</p>}

        {/* Image */}
        {post.image_url && (
          <img
            src={post.image_url}
            alt="Post"
            style={styles.image}
            onError={(e) => { e.target.style.display = 'none' }}
          />
        )}

        {/* Upvote row + Edit/Delete buttons */}
        <div style={styles.actionRow}>
          <button style={styles.upvoteBtn} onClick={handleUpvote}>
            👍 {post.upvotes ?? 0} upvote{post.upvotes !== 1 ? 's' : ''}
          </button>

          <div style={styles.editDeleteRow}>
            <Link to={`/edit/${post.id}`}>
              <button style={styles.editBtn} title="Edit post">✏️</button>
            </Link>
            <button style={styles.deleteBtn} onClick={handleDelete} title="Delete post">🗑️</button>
          </div>
        </div>
      </div>

      {/* Comments section */}
      <div style={styles.commentsSection}>
        {/* Existing comments */}
        {(Array.isArray(post.comments) ? post.comments : []).length > 0 && (
          <div style={styles.commentsList}>
            {(Array.isArray(post.comments) ? post.comments : []).map((c, i) => (
              <div key={i} style={styles.commentItem}>
                <span style={styles.commentBullet}>—</span> {c}
              </div>
            ))}
          </div>
        )}

        {/* Add comment input */}
        <div style={styles.commentInputRow}>
          <input
            style={styles.commentInput}
            type="text"
            placeholder="Leave a comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddComment()
            }}
          />
          <button
            style={submittingComment ? styles.commentBtnDisabled : styles.commentBtn}
            onClick={handleAddComment}
            disabled={submittingComment}
          >
            Post
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '2rem 1.5rem',
  },
  back: {
    display: 'inline-block',
    marginBottom: '1rem',
    color: '#1db89a',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  card: {
    background: '#fff',
    borderRadius: '10px',
    padding: '2rem',
    boxShadow: '0 1px 6px rgba(0,0,0,0.08)',
  },
  timestamp: {
    fontSize: '0.85rem',
    color: '#888',
    marginBottom: '0.6rem',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#1a1a1a',
    marginBottom: '1rem',
    lineHeight: 1.3,
  },
  content: {
    fontSize: '1rem',
    color: '#444',
    lineHeight: 1.7,
    marginBottom: '1rem',
  },
  image: {
    maxWidth: '100%',
    maxHeight: '400px',
    objectFit: 'contain',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    display: 'block',
  },
  actionRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid #f0f0f0',
  },
  upvoteBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'none',
    border: '2px solid #1db89a',
    color: '#1db89a',
    padding: '8px 18px',
    borderRadius: '999px',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  editDeleteRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  editBtn: {
    background: '#f0f0f0',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'background 0.15s',
  },
  deleteBtn: {
    background: '#f0f0f0',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 12px',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'background 0.15s',
  },
  commentsSection: {
    background: '#f8f8f8',
    borderRadius: '10px',
    padding: '1.5rem 2rem',
    marginTop: '1rem',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  commentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
    marginBottom: '1rem',
  },
  commentItem: {
    fontSize: '0.95rem',
    color: '#333',
    lineHeight: 1.5,
  },
  commentBullet: {
    color: '#1db89a',
    fontWeight: 700,
    marginRight: '4px',
  },
  commentInputRow: {
    display: 'flex',
    gap: '0.75rem',
  },
  commentInput: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid #ddd',
    fontSize: '0.95rem',
    outline: 'none',
    background: '#fff',
    fontFamily: "'DM Sans', sans-serif",
  },
  commentBtn: {
    background: '#1db89a',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  commentBtnDisabled: {
    background: '#aaa',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'not-allowed',
  },
  empty: {
    textAlign: 'center',
    color: '#888',
    marginTop: '4rem',
    fontSize: '1rem',
  },
}
