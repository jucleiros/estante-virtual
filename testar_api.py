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

r = requests.post(BASE + "/prateleiras", json={"nome": "Prateleira de teste"})
print("POST prateleira", r.status_code, r.json())
id_p = r.json()["id"]

r = requests.put(BASE + "/prateleiras/" + str(id_p), json={"nome": "Renomeada"})
print("PUT prateleira", r.status_code, r.json())

livro = {"prateleiraId": id_p, "titulo": "Teste", "autor": "Eu", "paginas": 100, "lido": False}
r = requests.post(BASE + "/livros", json=livro)
id_livro = r.json()["id"]

r = requests.delete(BASE + "/prateleiras/" + str(id_p))
print("DELETE com livro", r.status_code, r.json())      # esperado: 409

requests.delete(BASE + "/livros/" + str(id_livro))
r = requests.delete(BASE + "/prateleiras/" + str(id_p))
print("DELETE vazia", r.status_code)                      # esperado: 204

r = requests.post(BASE + "/prateleiras", json={"nome": "   "})
print("inválida", r.status_code, r.json())                # esperado: 400
r = requests.delete(BASE + "/prateleiras/99999")
print("inexistente", r.status_code)                       # esperado: 404

r = requests.post(BASE + "/importar", json={"prateleiras": [{"id": 1, "nome": "A"}], "livros": [{"id": 1}]})
print("importar inválido", r.status_code, r.json())     # esperado: 400