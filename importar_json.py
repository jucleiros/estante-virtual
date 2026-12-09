import json
from db import criar_tabelas, substituir_dados

criar_tabelas()

with open("estante-virtual.json", encoding="utf-8") as arquivo:
    dados = json.load(arquivo)

substituir_dados(dados["prateleiras"], dados["livros"])
print(len(dados["prateleiras"]), "prateleiras e", len(dados["livros"]), "livros importados")