# Estante Virtual

Site para organizar seus livros numa estante interativa: prateleiras com nome, livros lidos e não lidos distintos visualmente, detalhes ao clicar e zoom.

## Funcionalidades

- Prateleiras: criar, renomear e remover (só quando vazias)
- Livros: adicionar, editar, remover e marcar como lido ou não lido
- Detalhes ao clicar no livro: título, autor, páginas, data de leitura, nota e resenha
- Largura da lombada proporcional ao número de páginas
- Zoom na estante
- Exportar e importar a estante em JSON (backup)
- Dados salvos em banco SQLite, acessados por uma API

## Tecnologias

- Front-end: HTML, CSS e JavaScript
- Back-end: Python com Flask
- Banco de dados: SQLite

## Como rodar

Pré-requisito: Python 3 instalado.

```bash
git clone https://github.com/jucleiros/estante-virtual.git
cd estante-virtual
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # Mac/Linux
pip install -r requirements.txt
python app.py
```

Acesse `http://127.0.0.1:5000`.

O banco (`estante.db`) é criado no primeiro uso e não vai para o repositório. Para começar com dados, use o botão **Importar** com um arquivo exportado antes.

## Estrutura do projeto

```
estante-virtual/
├── app.py               # servidor Flask e rotas da API
├── db.py                # acesso ao banco SQLite
├── importar_json.py     # carga de um JSON direto no banco
├── testar_api.py        # script para testar a API
├── requirements.txt
└── static/
    ├── index.html
    ├── style.css
    └── script.js
```

## API

| Método | Rota | O que faz |
|---|---|---|
| GET | `/api/dados` | Lista prateleiras e livros |
| POST | `/api/livros` | Cria um livro |
| PUT | `/api/livros/<id>` | Atualiza um livro |
| DELETE | `/api/livros/<id>` | Remove um livro |
| POST | `/api/prateleiras` | Cria uma prateleira |
| PUT | `/api/prateleiras/<id>` | Renomeia uma prateleira |
| DELETE | `/api/prateleiras/<id>` | Remove uma prateleira (409 se tiver livros) |
| POST | `/api/importar` | Substitui todos os dados por um JSON exportado |

## Formato do backup (JSON)

```json
{
  "versao": 1,
  "exportadoEm": "2026-12-17T12:00:00.000Z",
  "prateleiras": [{ "id": 1, "nome": "Ficção" }],
  "livros": [{
    "id": 1, "prateleiraId": 1, "titulo": "Dom Casmurro",
    "autor": "Machado de Assis", "paginas": 256, "altura": 130,
    "lido": true, "dataLeitura": "2025-03-14", "nota": 5, "resenha": ""
  }]
}
```

## Temas

| Madeira (padrão) | Minimalista | Noturno |
|---|---|---|

## Roadmap

- [x] Estante visual com prateleiras, zoom e detalhes do livro
- [x] Adicionar, editar e remover livros e prateleiras
- [x] Banco de dados SQLite e API com Flask
- [x] Exportar e importar JSON
- [x] Menu lateral e temas
- [ ] Contas de usuário (login e estante própria)
- [ ] Estantes públicas compartilháveis
- [ ] Hospedagem na internet

## Autora

Julia