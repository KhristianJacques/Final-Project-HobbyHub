import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../superbaseClient'

export default function EditPost() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Load existing post data into the form
  useEffect(() => {
    async function fetchPost() {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Error fetching post:', error)
      } else {
        setTitle(data.title ?? '')
        setContent(data.content ?? '')
        setImageUrl(data.image_url ?? '')
      }
      setLoading(false)
    }
    fetchPost()
  }, [id])

  async function handleUpdate() {
    if (!title.trim()) {
      setError('Title is required.')
      return
    }

    setSaving(true)
    setError('')

    const { error: supaError } = await supabase
      .from('posts')
      .update({
        title: title.trim(),
        content: content.trim() || null,
        image_url: imageUrl.trim() || null,
      })
      .eq('id', id)

    if (supaError) {
      console.error('Error updating post:', supaError)
      setError('Something went wrong. Please try again.')
      setSaving(false)
      return
    }

    // Go back to the post page after saving
    navigate(`/post/${id}`)
  }

  if (loading) return <p style={styles.empty}>Loading post...</p>

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Update Post</h1>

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

        <div style={styles.btnRow}>
          <button
            style={saving ? styles.btnDisabled : styles.btn}
            onClick={handleUpdate}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Update Post'}
          </button>
          <button
            style={styles.cancelBtn}
            onClick={() => navigate(`/post/${id}`)}
          >
            Cancel
          </button>
        </div>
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
  btnRow: {
    display: 'flex',
    gap: '0.75rem',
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
  },
  cancelBtn: {
    background: 'transparent',
    color: '#555',
    border: '1.5px solid #ddd',
    padding: '10px 22px',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  empty: {
    textAlign: 'center',
    color: '#888',
    marginTop: '4rem',
    fontSize: '1rem',
  },
}
