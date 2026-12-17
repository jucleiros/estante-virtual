import random
import sqlite3
from flask import Flask, jsonify, request
from db import (criar_tabelas, listar_prateleiras, listar_livros, criar_livro, atualizar_livro, remover_livro, buscar_prateleira, contar_livros, criar_prateleira, renomear_prateleira, remover_prateleira, substituir_dados)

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

def validar_prateleira(dados):
    if not isinstance(dados, dict):
        return "Corpo da requisição inválido."
    nome = dados.get("nome")
    if not isinstance(nome, str) or nome.strip() == "":
        return "O nome da prateleira é obrigatório."
    return None

@app.route("/api/prateleiras", methods=["POST"])
def post_prateleira():
    dados = request.get_json(silent=True)
    erro = validar_prateleira(dados)
    if erro:
        return jsonify({"erro": erro}), 400
    prateleira = criar_prateleira(dados["nome"].strip())
    return jsonify(prateleira), 201

@app.route("/api/prateleiras/<int:prateleira_id>", methods=["PUT"])
def put_prateleira(prateleira_id):
    dados = request.get_json(silent=True)
    erro = validar_prateleira(dados)
    if erro:
        return jsonify({"erro": erro}), 400
    prateleira = renomear_prateleira(prateleira_id, dados["nome"].strip())
    if prateleira is None:
        return jsonify({"erro": "Prateleira não encontrada."}), 404
    return jsonify(prateleira)

@app.route("/api/prateleiras/<int:prateleira_id>", methods=["DELETE"])
def delete_prateleira(prateleira_id):
    if buscar_prateleira(prateleira_id) is None:
        return jsonify({"erro": "Prateleira não encontrada."}), 404
    if contar_livros(prateleira_id) > 0:
        return jsonify({"erro": "Só é possível remover prateleiras vazias."}), 409
    remover_prateleira(prateleira_id)
    return "", 204

def validar_importacao(dados):
    if not isinstance(dados, dict):
        return "Arquivo inválido"
    prateleiras = dados.get("prateleiras")
    livros = dados.get("livros")
    if not isinstance(prateleiras, list) or not isinstance(livros, list):
        return "O arquivo precisa ter as listas 'prateleiras' e 'livros'."

    for p in prateleiras:
        if (not isinstance(p, dict) or not isinstance(p.get("id"), int)
                or not isinstance(p.get("nome"), str) or p["nome"].strip() == ""):
            return "Há uma prateleira inválida no arquivo."

    ids_prateleiras = [p["id"] for p in prateleiras]

    for l in livros:
        erro = validar_livro(l)
        if erro:
            return "Livro inválido no arquivo: " + erro
        if not isinstance(l.get("id"), int):
            return "O id do livro precisa ser um número inteiro."
        if not isinstance(l.get("altura"), int):
            return "A altura do livro precisa ser um número inteiro."
        if l["prateleiraId"] not in ids_prateleiras:
            return 'O livro "' + l["titulo"] + '" aponta para uma prateleira que não existe no arquivo.'

    return None

@app.route("/api/importar", methods=["POST"])
def post_importar():
    dados = request.get_json(silent=True)
    erro = validar_importacao(dados)
    if erro:
        return jsonify({"erro": erro}), 400
    try:
        substituir_dados(dados["prateleiras"], dados["livros"])
    except sqlite3.IntegrityError:
        return jsonify({"erro": "Arquivo inconsistente (ids repetidos?)."}), 400
    return jsonify({
        "prateleiras": len(dados["prateleiras"]),
        "livros": len(dados["livros"])
    })


if __name__ == "__main__":
    app.run(debug=True)