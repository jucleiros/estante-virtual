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

def buscar_livro(livro_id):
    conexao = conectar()
    linha = conexao.execute("SELECT * FROM livros WHERE id = ?", (livro_id,)).fetchone()
    conexao.close()
    if linha is None:
        return None
    livro = dict(linha)
    livro["lido"] = bool(livro["lido"])
    return livro

def criar_livro(dados):
    conexao = conectar()
    try:
        with conexao:
            cursor = conexao.execute(
                "INSERT INTO livros (prateleiraId, titulo, autor, paginas, altura, lido, dataLeitura, nota, resenha) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (dados["prateleiraId"], dados["titulo"], dados["autor"], dados["paginas"],
                 dados["altura"], dados["lido"], dados.get("dataLeitura"), dados.get("nota"),
                 dados.get("resenha") or "")
            )
            novo_id = cursor.lastrowid
    finally:
        conexao.close()
    return buscar_livro(novo_id)

def remover_livro(livro_id):
    conexao = conectar()
    try:
        with conexao:
            cursor = conexao.execute("DELETE FROM livros WHERE id = ?", (livro_id,))
            return cursor.rowcount > 0
    finally:
        conexao.close()

def atualizar_livro(livro_id, dados):
    conexao = conectar()
    try:
        with conexao:
            cursor = conexao.execute(
                "UPDATE livros SET prateleiraId = ?, titulo = ?, autor = ?, paginas = ?, "
                "lido = ?, dataLeitura = ?, nota = ?, resenha = ? WHERE id = ?",
                (dados["prateleiraId"], dados["titulo"], dados["autor"], dados["paginas"],
                 dados["lido"], dados.get("dataLeitura"), dados.get("nota"), dados.get("resenha") or "", livro_id)
                )
            alterou = cursor.rowcount > 0
    finally:
        conexao.close()

    if not alterou:
        return None
    return buscar_livro(livro_id)

def buscar_prateleira(prateleira_id):
    conexao = conectar()
    linha = conexao.execute("SELECT * FROM prateleiras WHERE id = ?", (prateleira_id,)).fetchone()
    conexao.close()
    if linha is None:
        return None
    return dict(linha)

def contar_livros(prateleira_id):
    conexao = conectar()
    linha = conexao.execute(
        "SELECT COUNT(*) AS total FROM livros WHERE prateleiraId = ?", (prateleira_id,)
    ).fetchone()
    conexao.close()
    return linha["total"]

def criar_prateleira(nome):
    conexao = conectar()
    try:
        with conexao:
            cursor = conexao.execute("INSERT INTO prateleiras (nome) VALUES (?)", (nome,))
            novo_id = cursor.lastrowid
    finally:
        conexao.close()
    return buscar_prateleira(novo_id)

def renomear_prateleira(prateleira_id, nome):
    conexao = conectar()
    try:
        with conexao:
            cursor = conexao.execute(
                "UPDATE prateleiras SET nome = ? WHERE id = ?", (nome, prateleira_id)
            )
            alterou = cursor.rowcount > 0
    finally:
        conexao.close()
    if not alterou:
        return None
    return buscar_prateleira(prateleira_id)

def remover_prateleira(prateleira_id):
    conexao = conectar()
    try:
        with conexao:
            cursor = conexao.execute("DELETE FROM prateleiras WHERE id = ?", (prateleira_id,))
            return cursor.rowcount > 0
    finally:
        conexao.close()
