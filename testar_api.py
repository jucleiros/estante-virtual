# precisa de: pip install requests
import requests

BASE = "http://127.0.0.1:5000/api"
PRATELEIRA = 1 

novo = {"prateleiraId": PRATELEIRA, "titulo": "Livro de teste", "autor": "Eu",
        "paginas": 200, "lido": False}

r = requests.post(BASE + "/livros", json=novo)
print("POST", r.status_code, r.json())
id_novo = r.json()["id"]

edicao = dict(novo, titulo="Título editado", lido=True, nota=4, dataLeitura="2026-12-01")
r = requests.put(BASE + "/livros/" + str(id_novo), json=edicao)
print("PUT", r.status_code, r.json())

r = requests.delete(BASE + "/livros/" + str(id_novo))
print("DELETE", r.status_code)

r = requests.post(BASE + "/livros", json={"titulo": ""})
print("inválido", r.status_code, r.json())

r = requests.delete(BASE + "/livros/99999")
print("inexistente", r.status_code)