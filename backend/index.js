const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./database.db");

// inicjalizacja bazy danych
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      content TEXT,
      author TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER,
      parent_id INTEGER,
      author TEXT,
      content TEXT
    )
  `);
});

// pobieranie artykułów
app.get("/articles", (req, res) => {
  db.all("SELECT * FROM articles", (err, rows) => {
    res.json(rows);
  });
});

// dodawanie artykułu
app.post("/articles", (req, res) => {
  const { title, content, author } = req.body;
  db.run(
    "INSERT INTO articles (title, content, author) VALUES (?, ?, ?)",
    [title, content, author],
    () => res.json({ status: "ok" })
  );
});

// komentarze do artykułu
app.get("/comments/:articleId", (req, res) => {
  db.all(
    "SELECT * FROM comments WHERE article_id = ?",
    [req.params.articleId],
    (err, rows) => res.json(rows)
  );
});

// dodawanie komentarza lub odpowiedzi
app.post("/comments", (req, res) => {
  const { article_id, parent_id, author, content } = req.body;
  db.run(
    "INSERT INTO comments (article_id, parent_id, author, content) VALUES (?, ?, ?, ?)",
    [article_id, parent_id, author, content],
    () => res.json({ status: "ok" })
  );
});

app.listen(5000, () => {
  console.log("Backend działa na porcie 5000");
});
