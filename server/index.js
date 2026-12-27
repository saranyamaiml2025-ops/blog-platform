const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Blog Platform API is running!");
});

// Get all posts with comments
app.get("/api/posts", (req, res) => {
  const posts = db.prepare("SELECT * FROM posts").all();
  const getComments = db.prepare(
    "SELECT * FROM comments WHERE post_id = ?"
  );

  res.json(posts.map(post => ({
    ...post,
    comments: getComments.all(post.id)
  })));
});

// Create post
app.post("/api/posts", (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "Title and content required" });
  }

  const result = db.prepare(
    "INSERT INTO posts (title, content) VALUES (?, ?)"
  ).run(title, content);

  res.json({ id: result.lastInsertRowid, title, content });
});

// Edit post
app.put("/api/posts/:id", (req, res) => {
  const { title, content } = req.body;

  const result = db.prepare(
    "UPDATE posts SET title = ?, content = ? WHERE id = ?"
  ).run(title, content, req.params.id);

  if (!result.changes) {
    return res.status(404).json({ message: "Post not found" });
  }

  res.json({ message: "Post updated successfully" });
});

// Delete post
app.delete("/api/posts/:id", (req, res) => {
  const id = req.params.id;
  db.prepare("DELETE FROM comments WHERE post_id = ?").run(id);
  const result = db.prepare("DELETE FROM posts WHERE id = ?").run(id);

  if (!result.changes) {
    return res.status(404).json({ message: "Post not found" });
  }

  res.json({ message: "Post deleted successfully" });
});

// Add comment
app.post("/api/posts/:id/comments", (req, res) => {
  const { comment } = req.body;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: "Comment required" });
  }

  const result = db.prepare(
    "INSERT INTO comments (post_id, comment) VALUES (?, ?)"
  ).run(req.params.id, comment);

  res.json({ id: result.lastInsertRowid, comment });
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});