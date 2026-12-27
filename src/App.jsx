import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);

  const API = "https://blog-platform-api-wpf0.onrender.com";

  // Fetch all posts
  const fetchPosts = async () => {
    try {
      const response = await fetch(`${API}/api/posts`);

      if (!response.ok) {
        throw new Error("Failed to load posts");
      }

      const data = await response.json();
      setPosts(data);
    } catch (error) {
      console.log("Failed to load posts:", error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Create or update post
  const addPost = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      alert("Please enter title and content");
      return;
    }

    try {
      const url = editingId
        ? `${API}/api/posts/${editingId}`
        : `${API}/api/posts`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, content }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        alert("Error: " + response.status + " " + errorText);
        return;
      }

      setTitle("");
      setContent("");
      setEditingId(null);

      await fetchPosts();
      alert("Post published successfully!");
    } catch (error) {
      alert("Unable to save post. Check backend.");
    }
  };

  // Delete post
  const deletePost = async (id) => {
    try {
      const response = await fetch(
        `${API}/api/posts/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      await fetchPosts();
    } catch (error) {
      alert("Unable to delete post.");
    }
  };

  // Edit post
  const editPost = (post) => {
    setTitle(post.title);
    setContent(post.content);
    setEditingId(post.id);
  };

  // Add comment
  const addComment = async (postId) => {
    if (!comment.trim()) {
      alert("Please enter a comment");
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/posts/${postId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ comment }),
        }
      );

      if (!response.ok) {
        throw new Error("Comment failed");
      }

      setComment("");
      await fetchPosts();
    } catch (error) {
      alert("Unable to add comment.");
    }
  };

  return (
    <div className="app">
      <header className="navbar">
        <h2>BlogSpace</h2>
        <span>Share Your Stories</span>
      </header>

      <main className="container">
        <h1>Welcome to BlogSpace</h1>

        <p className="subtitle">
          Write, share and explore amazing stories.
        </p>

        <form className="post-form" onSubmit={addPost}>
          <h2>
            {editingId ? "Edit Blog Post" : "Create a Blog Post"}
          </h2>

          <input
            type="text"
            placeholder="Enter blog title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            placeholder="Write your story..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          <button type="submit">
            {editingId ? "Update Post" : "Publish Post"}
          </button>
        </form>

        <section className="posts">
          <h2>Recent Blog Posts</h2>

          {posts.length === 0 ? (
            <p>No posts yet. Be the first to publish!</p>
          ) : (
            posts.map((post) => (
              <article className="post-card" key={post.id}>
                <h3>{post.title}</h3>
                <p>{post.content}</p>

                <button
                  type="button"
                  onClick={() => editPost(post)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => deletePost(post.id)}
                >
                  Delete
                </button>

                <div className="comments">
                  <h4>Comments</h4>

                  {(post.comments || []).map((item) => (
                    <p key={item.id}>{item.comment}</p>
                  ))}

                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />

                  <button
                    type="button"
                    onClick={() => addComment(post.id)}
                  >
                    Add Comment
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default App;