import { useEffect, useState } from "react";

function App() {
  const [articles, setArticles] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/articles")
      .then(res => res.json())
      .then(data => {
        setArticles(data);
        data.forEach(a => loadComments(a.id));
      });
  }, []);

  const loadComments = (articleId) => {
    fetch(`http://localhost:5000/comments/${articleId}`)
      .then(res => res.json())
      .then(data => {
        setComments(prev => ({ ...prev, [articleId]: data }));
      });
  };

  const addArticle = () => {
    fetch("http://localhost:5000/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, author })
    }).then(() => window.location.reload());
  };

  const addComment = (articleId) => {
    fetch("http://localhost:5000/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        article_id: articleId,
        parent_id: null,
        author: commentAuthor,
        content: commentText
      })
    }).then(() => {
      setCommentText("");
      setCommentAuthor("");
      loadComments(articleId);
    });
  };

  return (
    <div className="container">
      <h1 className="title">Mini-blog, 66825</h1>

      <div className="card form">
        <input placeholder="Tytuł" onChange={e => setTitle(e.target.value)} />
        <input placeholder="Autor" onChange={e => setAuthor(e.target.value)} />
        <textarea placeholder="Treść artykułu" onChange={e => setContent(e.target.value)} />
        <button onClick={addArticle}>Dodaj artykuł</button>
      </div>

      {articles.map(a => (
        <div key={a.id} className="card article">
          <h2>{a.title}</h2>
          <p>{a.content}</p>
          <span className="author">Autor: {a.author}</span>

          <div className="comments">
            <h3>Komentarze</h3>

            {(comments[a.id] || []).map(c => (
              <div key={c.id} className="comment">
                <strong>{c.author}</strong>
                <p>{c.content}</p>
              </div>
            ))}

            <div className="comment-form">
              <input
                placeholder="Twoje imię"
                value={commentAuthor}
                onChange={e => setCommentAuthor(e.target.value)}
              />
              <textarea
                placeholder="Komentarz"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
              />
              <button onClick={() => addComment(a.id)}>Dodaj komentarz</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
