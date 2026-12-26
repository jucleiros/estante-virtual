//===== 1. ESTADO =====
let prateleiras = [];
let livros = [];
let livroAberto = null;
let livroEmEdicao = null;
let zoom = 100;

//===== 2. ELEMENTOS DA PÁGINA =====
const estante = document.querySelector(".estante");
const zoomValor = document.getElementById("zoom-valor");
const modal = document.getElementById("modal");
const modalForm = document.getElementById("modal-form");
const form = document.getElementById("form-livro");
const campoLido = document.getElementById("campo-lido");
const camposLeitura = document.getElementById("campos-leitura");
const inputArquivo = document.getElementById("arquivo-importar");
const seletorTema = document.getElementById("seletor-tema")

//===== 3. SERVIDOR(API) =====
async function chamarApi(url, metodo, corpo) {
    const opcoes = { method: metodo };
    if (corpo) {
        opcoes.headers = { "Content-Type": "application/json" };
        opcoes.body = JSON.stringify(corpo);
    }

    const resposta = await fetch(url, opcoes);

    if (resposta.status === 204) {
        return null;
    }
    const dados = await resposta.json();
    if (!resposta.ok) {
        throw new Error(dados.erro || "Erro " + resposta.status);
    }
    return dados;
}

async function carregarDoServidor() {
    const resposta = await fetch("/api/dados");
    if (!resposta.ok) {
        throw new Error("Erro ao carregar dados: " + resposta.status);
    }
    const dados = await resposta.json();
    prateleiras = dados.prateleiras;
    livros = dados.livros;
}

async function recarregar() {
    await carregarDoServidor();
    renderizarEstante();
}

//===== 4. DESENHO DA ESTANTE =====
function calcularLargura(paginas){
    return Math.min(Math.max(paginas/10, 24), 70)
}

function formatarData(data) {
    if (!data) return "-";
    return data.split("-").reverse().join("/");
}

function criarLivro(livro){
    const el = document.createElement("div");
    el.classList.add("livro", livro.lido ? "lido" : "nao-lido");
    el.textContent = livro.titulo;
    el.style.setProperty("--altura", livro.altura + "px");
    el.style.setProperty("--largura", calcularLargura(livro.paginas) + "px");
    el.style.setProperty("--cor", "var(--livro-" + (livro.id % 6) + ")");
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", livro.titulo + (livro.lido ? ", lido" : ", não lido"));
    el.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            abrirModal(livro);
        }
    });

    el.addEventListener("click", function(){
        abrirModal(livro);
    });
    return el;
}

function criarPrateleira(prateleira) {
    const secao = document.createElement("section");
    secao.classList.add("prateleira");
    
    const titulo = document.createElement("h2");
    titulo.classList.add("prateleira-nome");
    titulo.textContent = prateleira.nome;

    const container = document.createElement("div");
    container.classList.add("livros")

    const livrosDaPrateleira = livros.filter(function(livro){
        return livro.prateleiraId === prateleira.id
    });

    livrosDaPrateleira.forEach(function(livro){
        container.appendChild(criarLivro(livro))
    });

    const cabecalho = document.createElement("div");
    cabecalho.classList.add("prateleira-cabecalho");

    const btnRenomear = document.createElement("button");
    btnRenomear.textContent = "Renomear";
    btnRenomear.addEventListener("click", function() {
        renomearPrateleira(prateleira);
    });

    const btnRemover = document.createElement("button");
    btnRemover.textContent = "Remover";
    btnRemover.addEventListener("click", function() {
        removerPrateleira(prateleira, livrosDaPrateleira);
    });

    cabecalho.append(titulo, btnRenomear, btnRemover);
    secao.append(cabecalho, container);
    return secao
}

function renderizarEstante() {
    estante.innerHTML = "";
    prateleiras.forEach(function(prateleira) {
        estante.appendChild(criarPrateleira(prateleira))
    });
}

//===== 5. MODAL DE DETALHES =====
function abrirModal(livro) {
    document.getElementById("modal-titulo").textContent = livro.titulo;
    document.getElementById("modal-autor").textContent = livro.autor;
    document.getElementById("modal-paginas").textContent = livro.paginas;
    document.getElementById("modal-status").textContent = livro.lido ? "Lido" : "Não lido";
    document.getElementById("modal-leitura").textContent = formatarData(livro.dataLeitura);
    document.getElementById("modal-nota").textContent = livro.nota || "-";
    document.getElementById("modal-resenha").textContent = livro.resenha || "Sem resenha";
    livroAberto = livro;
    document.getElementById("modal-alternar-lido").textContent = livro.lido ? "Marcar como não lido" : "Marcar como lido";
  
    modal.hidden = false;
}

function fecharModal() {
    modal.hidden = true;
}

document.getElementById("modal-fechar").addEventListener("click", fecharModal);

modal.addEventListener("click", function(event){
    if (event.target === modal) {
        fecharModal();
    };
})

document.getElementById("modal-alternar-lido").addEventListener("click", async function () {
    const atualizado = Object.assign({}, livroAberto, { lido: !livroAberto.lido });
    try {
        await chamarApi("/api/livros/" + livroAberto.id, "PUT", atualizado);
        await recarregar();
        const livroNovo = livros.find(function (livro) {
            return livro.id === livroAberto.id;
        });
        abrirModal(livroNovo);
    } catch (erro) {
        alert("Não foi possível atualizar: " + erro.message);
    }
})

document.getElementById("modal-editar").addEventListener("click", function() {
    fecharModal();
    abrirFormulario(livroAberto);
})

document.getElementById("modal-remover").addEventListener("click", async function () {
    if (!confirm('Remover "' + livroAberto.titulo + '" da estante?')) return;
    try {
        await chamarApi("/api/livros/" + livroAberto.id, "DELETE");
        await recarregar();
        fecharModal();
    } catch (erro) {
        alert("Não foi possível remover: " + erro.message);
    }
})

//===== 6. FORMULÁRIO DE LIVRO =====
function preencherSelectPrateleiras() {
    const select = document.getElementById("campo-prateleira");
    select.innerHTML = "";
    prateleiras.forEach(function (prateleira) {
        const opcao = document.createElement("option");
        opcao.value = prateleira.id;
        opcao.textContent = prateleira.nome;
        select.appendChild(opcao)
    });
}

function abrirFormulario(livro) {
    livroEmEdicao = livro || null;
    form.reset();
    preencherSelectPrateleiras();
    document.getElementById("form-titulo").textContent = livro ? "Editar livro" : "Adicionar livro";

    if (livro) {
        document.getElementById("campo-titulo").value = livro.titulo;
        document.getElementById("campo-autor").value = livro.autor;
        document.getElementById("campo-paginas").value = livro.paginas;
        document.getElementById("campo-prateleira").value = livro.prateleiraId;
        campoLido.checked = livro.lido;
        document.getElementById("campo-data").value = livro.dataLeitura || "";
        document.getElementById("campo-nota").value = livro.nota || "";
        document.getElementById("campo-resenha").value = livro.resenha || "";
    }

    camposLeitura.hidden = !campoLido.checked;
    modalForm.hidden = false;
}

function fecharFormulario() {
    modalForm.hidden = true;
}

campoLido.addEventListener("change", function () {
    camposLeitura.hidden = !campoLido.checked;
});

document.getElementById("btn-novo-livro").addEventListener("click", function(){
    if (prateleiras.length === 0) {
        alert("Crie uma prateleira primeiro.");
        return;
    }
    abrirFormulario();
})

document.getElementById("form-cancelar").addEventListener("click", fecharFormulario);

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const lido = campoLido.checked;
    const dados = {
        prateleiraId: Number(document.getElementById("campo-prateleira").value),
        titulo: document.getElementById("campo-titulo").value.trim(),
        autor: document.getElementById("campo-autor").value.trim(),
        paginas: Number(document.getElementById("campo-paginas").value),
        lido: lido,
        dataLeitura: lido ? (document.getElementById("campo-data").value || null) : null,
        nota: lido ? (Number(document.getElementById("campo-nota").value) || null) : null,
        resenha: document.getElementById("campo-resenha").value.trim()
    }

    try {
        if (livroEmEdicao) {
            await chamarApi("/api/livros/" + livroEmEdicao.id, "PUT", dados);
        } else {
            await chamarApi("/api/livros", "POST", dados)
        }
        await recarregar();
        fecharFormulario();
    } catch (erro) {
        alert("Não foi possível salvar: " + erro.message);
    }
})

modalForm.addEventListener("click", function(event){
    if (event.target === modalForm) {
        fecharFormulario();
    };
})

//===== 7. PRATELEIRAS =====
document.getElementById("btn-nova-prateleira").addEventListener("click", async function() {
    const nome = prompt("Nome da nova prateleira:");
    if (nome === null || nome.trim() === "") return;
    try {
        await chamarApi("/api/prateleiras", "POST", { nome: nome.trim() });
        await recarregar();
    } catch (erro) {
        alert("Não foi possível criar a prateleira: " + erro.message);
    }
})

async function renomearPrateleira(prateleira) {
    const novoNome = prompt("Novo nome de prateleira:", prateleira.nome);
    if (novoNome === null || novoNome.trim() === "") return;
    try {
        await chamarApi("/api/prateleiras/" + prateleira.id, "PUT", { nome: novoNome.trim() });
        await recarregar();
    } catch (erro) {
        alert("Não foi possível renomear: " + erro.message);
    }
}

async function removerPrateleira(prateleira, livrosDaPrateleira) {
    if (livrosDaPrateleira.length > 0) {
        alert("Só é possível remover prateleiras vazias. Mova ou remova os livros antes.");
        return
    }
    if (!confirm('Remover a prateleira "' + prateleira.nome + '"?')) return;
    try {
        await chamarApi("/api/prateleiras/" + prateleira.id, "DELETE");
        await recarregar();
    } catch (erro) {
        alert("Não foi possível remover: " + erro.message);
    }
}

//===== 8. ZOOM =====
function aplicarZoom() {
    estante.style.zoom = zoom + "%";
    zoomValor.textContent = zoom + "%";
}

document.getElementById("zoom-mais").addEventListener("click", function(){
    zoom = Math.min(zoom + 10, 200);
    aplicarZoom();
})

document.getElementById("zoom-menos").addEventListener("click", function () {
  zoom = Math.max(zoom - 10, 60);
  aplicarZoom();
})

//===== 9. EXPORTAR E IMPORTAR =====
function exportarDados() {
    const conteudo = {
        versao: 1,
        exportadoEm: new Date().toISOString(),
        prateleiras: prateleiras,
        livros: livros
    };
    const texto = JSON.stringify(conteudo, null, 2);
    const arquivo = new Blob([texto], {type: "application/json" });
    const url = URL.createObjectURL(arquivo);

    const link = document.createElement("a");
    link.href = url;
    link.download = "estante-virtual.json";
    link.click();

    URL.revokeObjectURL(url);
}

document.getElementById("btn-exportar").addEventListener("click", exportarDados);

document.getElementById("btn-importar").addEventListener("click", function() {
    inputArquivo.click();
})

inputArquivo.addEventListener("change", function () {
    const arquivo = inputArquivo.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = function () {
        importarDados(leitor.result);
        inputArquivo.value = "";
    };
    leitor.readAsText(arquivo);
})

async function importarDados(texto) {
    let dados;
    try {
        dados = JSON.parse(texto);
    } catch (erro) {
        alert("Arquivo inválido: não é um JSON legível.");
        return;
    } 

    if (!dadosValidos(dados)) {
        alert("Arquivo inválido: não parece ser uma estante exportada.");
        return;
    }

    const resumo = dados.prateleiras.length + " prateleiras e " + dados.livros.length + " livros";
    if (!confirm("Isso vai SUBSTITUIR todos os dados atuais por " + resumo + ". Exporte antes se quiser guardar a versão atual. Continuar?")){
        return;
    }

    try{
        await chamarApi("/api/importar", "POST", dados);
        await recarregar();
    } catch (erro) {
        alert("Não foi possível importar: " + erro.message);
    }
}

function dadosValidos(dados) {
    if (!dados || !Array.isArray(dados.prateleiras) || !Array.isArray(dados.livros)) {
        return false;
    }

    const prateleirasOk = dados.prateleiras.every(function(p) {
        return typeof p.id === "number" && typeof p.nome === "string";
    });

    const livrosOk = dados.livros.every(function (livro) {
        return typeof livro.id === "number" 
        && typeof livro.prateleiraId === "number" 
        && typeof livro.titulo === "string" 
        && typeof livro.autor === "string" 
        && typeof livro.paginas === "number";
    });

    const prateleirasExistem = dados.livros.every(function(livro) {
        return dados.prateleiras.some(function(prateleira) {
            return prateleira.id === livro.prateleiraId;
        });
    });

    return prateleirasOk && livrosOk && prateleirasExistem;
}

//===== 10. TECLADO =====
document.addEventListener("keydown", function(event){
    if (event.key === "Escape") {
        fecharModal();
        fecharFormulario();
    };
})

//===== 11. TEMA =====
const TEMAS = ["madeira", "minimalista", "noturno"];

function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;
    try {
        localStorage.setItem("tema", tema);
    } catch (erro) {}
}

function iniciarTema() {
    let tema = "madeira";
    try {
        const salvo = localStorage.getItem("tema");
        if (TEMAS.includes(salvo)) tema = salvo;
    } catch (erro) {}
    aplicarTema(tema);
    seletorTema.value = tema;
}

seletorTema.addEventListener("change", function () {
    aplicarTema(seletorTema.value);
});

//===== 12. INICIALIZAÇÃO =====
async function iniciar() {
    try {
        await recarregar();
    } catch (erro) {
        console.error(erro);
        alert("Não foi possível carregar a estante. O servidor está rodando?")
    }
}

iniciarTema();
iniciar();