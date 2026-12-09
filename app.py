from flask import Flask, jsonify
from db import criar_tabelas, listar_prateleiras, listar_livros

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

if __name__ == "__main__":
    app.run(debug=True)
