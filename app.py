import random
import sqlite3
from flask import Flask, jsonify, request
from db import (criar_tabelas, listar_prateleiras, listar_livros, criar_livro, atualizar_livro, remover_livro)

app = Flask(__name__, static_folder="static", static_url_path="")
criar_tabelas()

@app.route("/")
def inicio():
    return app.send_static_file("index.html")

@app.route("/api/dados")
def obter_dados():
    return jsonify({
        "prateleiras": listar_prateleiras(),
        "livros": listar_livros()
    })

def validar_livro(dados):
    if not isinstance(dados, dict):
        return "Corpo da requisição inválido."
    for campo in ("titulo", "autor"):
        valor = dados.get(campo)
        if not isinstance(valor, str) or valor.strip() == "":
            return "O campo " + campo + " é obrigatório."
    if not isinstance(dados.get("paginas"), int) or dados["paginas"] < 1:
        return "O número de páginas deve ser um inteiro maior que zero."
    if not isinstance(dados.get("prateleiraId"), int) or dados["prateleiraId"] < 1:
        return "O Id da prateleira deve ser um inteiro maior que zero."
    if not isinstance(dados.get("lido"), bool):
        return "O lido deve ser verdadeiro ou falso."
    return None

@app.route("/api/livros", methods=["POST"])
def post_livro():
    dados = request.get_json(silent=True)
    erro = validar_livro(dados)
    if erro:
        return jsonify({"erro": erro}), 400
    dados["altura"] = random.randint(90, 130)
    try:
        livro = criar_livro(dados)
    except sqlite3.IntegrityError:
        return jsonify({"erro": "Prateleira inexistente."}), 400
    return jsonify(livro), 201

@app.route("/api/livros/<int:livro_id>", methods=["PUT"])
def put_livro(livro_id):
    dados = request.get_json(silent=True)
    erro = validar_livro(dados)
    if erro:
        return jsonify({"erro": erro}), 400
    try:
        livro = atualizar_livro(livro_id, dados)
    except sqlite3.IntegrityError:
        return jsonify({"erro": "Prateleira inexistente."}), 400
    if livro is None:
        return jsonify({"erro": "Livro não encontrado."}), 404
    return jsonify(livro)

@app.route("/api/livros/<int:livro_id>", methods=["DELETE"])
def delete_livro(livro_id):
    if not remover_livro(livro_id):
        return jsonify({"erro": "Livro não encontrado."}), 404
    return "", 204

if __name__ == "__main__":
    app.run(debug=True)