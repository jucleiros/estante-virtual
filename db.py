import sqlite3

CAMINHO_BANCO = "estante.db"

def conectar():
    conexao = sqlite3.connect(CAMINHO_BANCO)
    conexao.row_factory = sqlite3.Row
    conexao.execute("PRAGMA foreign_keys = ON")
    return conexao

def criar_tabelas():
    conexao = conectar()
    conexao.executescript("""
        CREATE TABLE IF NOT EXISTS prateleiras (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS livros (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            prateleiraId INTEGER NOT NULL REFERENCES prateleiras(id),
            titulo TEXT NOT NULL,
            autor TEXT NOT NULL,
            paginas INTEGER NOT NULL,
            altura INTEGER NOT NULL,
            lido INTEGER NOT NULL DEFAULT 0,
            dataLeitura TEXT,
            nota INTEGER,
            resenha TEXT NOT NULL DEFAULT ''
        );
    """)
    conexao.close()

def listar_prateleiras():
    conexao = conectar()
    linhas = conexao.execute("SELECT * FROM prateleiras ORDER BY id").fetchall()
    conexao.close()
    return [dict(linha) for linha in linhas]


def listar_livros():
    conexao = conectar()
    linhas = conexao.execute("SELECT * FROM livros ORDER BY id").fetchall()
    conexao.close()
    livros = []
    for linha in linhas:
        livro = dict(linha)
        livro["lido"] = bool(livro["lido"])
        livros.append(livro)
    return livros


def substituir_dados(prateleiras, livros):
    conexao = conectar()
    try:
        with conexao:
            conexao.execute("DELETE FROM livros")
            conexao.execute("DELETE FROM prateleiras")
            for p in prateleiras:
                conexao.execute(
                    "INSERT INTO prateleiras (id, nome) VALUES (?, ?)",
                    (p["id"], p["nome"])
                )
            for l in livros:
                conexao.execute(
                    "INSERT INTO livros (id, prateleiraId, titulo, autor, paginas, altura, lido, dataLeitura, nota, resenha) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    (l["id"], l["prateleiraId"], l["titulo"], l["autor"], l["paginas"], l["altura"], l["lido"], l.get("dataLeitura"), l.get("nota"), l.get("resenha") or "")
                )
    finally:
        conexao.close()