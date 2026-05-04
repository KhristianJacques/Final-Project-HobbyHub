import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../superbaseClient'

export default function CreatePost() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleCreate() {
    // Title is required
    if (!title.trim()) {
      setError('Please add a title for your post.')
      return
    }

    setLoading(true)
    setError('')

    const { data, error: supaError } = await supabase
      .from('posts')
      .insert([
        {
          title: title.trim(),
          content: content.trim() || null,
          image_url: imageUrl.trim() || null,
          upvotes: 0,
          comments: [],
        },
      ])
      .select()
      .single()

    if (supaError) {
      console.error('Error creating post:', supaError)
      setError('Something went wrong. Check the console for details.')
      setLoading(false)
      return
    }

    // Navigate to the new post's page
    navigate(`/post/${data.id}`)
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Create a New Post</h1>

        {error && <p style={styles.error}>{error}</p>}

        <input
          style={styles.input}
          type="text"
          placeholder="Title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          style={styles.textarea}
          placeholder="Content (Optional)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={8}
        />

        <input
          style={styles.input}
          type="text"
          placeholder="Image URL (Optional)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />

        <button
          style={loading ? styles.btnDisabled : styles.btn}
          onClick={handleCreate}
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Post'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  page: {
    display: 'flex',
    justifyContent: 'center',
    padding: '3rem 1.5rem',
  },
  card: {
    background: '#fff',
    borderRadius: '12px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '600px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  heading: {
    fontSize: '1.4rem',
    fontWeight: 700,
    color: '#1a1a1a',
    marginBottom: '0.5rem',
  },
  error: {
    color: '#e53e3e',
    fontSize: '0.9rem',
    background: '#fff5f5',
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #fed7d7',
  },
  input: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid #ddd',
    fontSize: '0.95rem',
    outline: 'none',
    color: '#333',
    transition: 'border-color 0.2s',
  },
  textarea: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid #ddd',
    fontSize: '0.95rem',
    outline: 'none',
    color: '#333',
    resize: 'vertical',
    fontFamily: "'DM Sans', sans-serif",
  },
  btn: {
    background: '#1db89a',
    color: '#fff',
    border: 'none',
    padding: '10px 22px',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
    alignSelf: 'flex-start',
  },
  btnDisabled: {
    background: '#aaa',
    color: '#fff',
    border: 'none',
    padding: '10px 22px',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'not-allowed',
    alignSelf: 'flex-start',
  },
}
