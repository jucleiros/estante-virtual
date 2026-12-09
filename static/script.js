//Modal - página que abre quando clica no livro
const modal = document.getElementById("modal");
let livroAberto = null;

// Zoom - função de dar zoom na estante e suas respectivas mudanças de 
let zoom = 100; 
const estante = document.querySelector(".estante");
const zoomValor = document.getElementById("zoom-valor");

function aplicarZoom() {
    estante.style.zoom = zoom + "%";
    zoomValor.textContent = zoom + "%";
};

document.getElementById("zoom-mais").addEventListener("click", function(){
    zoom = Math.min(zoom + 10, 200);
    aplicarZoom();
});

document.getElementById("zoom-menos").addEventListener("click", function () {
  zoom = Math.max(zoom - 10, 60);
  aplicarZoom();
});

// Função do Modal para abrir a janelinha ao clicar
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

function formatarData(data) {
    if (!data) return "-";
    return data.split("-").reverse().join("/");
};

// Mudar a largura do livro na estante
function calcularLargura(paginas){
    return Math.min(Math.max(paginas/10, 24), 70)
}


//3 opções de fechar Modal
function fecharModal() {
  modal.hidden = true;
};

document.getElementById("modal-fechar").addEventListener("click", fecharModal);
modal.addEventListener("click", function(event){
    if (event.target === modal) {
        fecharModal();
    };
});
document.addEventListener("keydown", function(event){
    if (event.key === "Escape") {
        fecharModal();
    };
});
document.getElementById("modal-alternar-lido").addEventListener("click", function(){
    livroAberto.lido = !livroAberto.lido;
    salvarDados();
    renderizarEstante();
    abrirModal(livroAberto);
})

// Etapa 3: gerar a estante a partir de dados + Etapa 4: Persistência

const prateleirasIniciais = [
    {id: 1, nome: "Ficção"},
    {id: 2, nome: "Fantasia"},
    {id: 3, nome: "Suspense"}
];

const livrosIniciais = [
    {
        id: 1,
        prateleiraId: 1,
        titulo: "Dom Casmurro",
        autor: "Machado de Assis",
        paginas: 256,
        altura: 130,
        lido: true,
        dataLeitura: "2025-03-14",
        nota: 5,
        resenha: ""
    },
    {
        id: 2,
        prateleiraId: 1,
        titulo: "1984",
        autor: "George Orwell",
        paginas: 386,
        altura: 110,
        lido: false,
        dataLeitura: null,
        nota: null,
        resenha: ""
    },
    {
        id: 3,
        prateleiraId: 1,
        titulo: "O Hobbit",
        autor: "J. R. R. Tolkien",
        paginas: 336,
        altura: 90,
        lido: true,
        dataLeitura: "2024-12-03",
        nota: 5,
        resenha: ""
    },
    {
        id: 4,
        prateleiraId: 1,
        titulo: "Tom Lake",
        autor: "Ann Patchett",
        paginas: 368,
        altura: 90,
        lido: false,
        dataLeitura: null,
        nota: null,
        resenha: ""
    },
    {
        id: 5,
        prateleiraId: 2,
        titulo: "Mistborn: o império final",
        autor: "Brandon Sanderson",
        paginas: 715,
        altura: 110,
        lido: true,
        dataLeitura: "2025-12-23",
        nota: 5,
        resenha: ""
    },
    {
        id: 6,
        prateleiraId: 2,
        titulo: "O caminho dos reis",
        autor: "Brandon Sanderson",
        paginas: 1240,
        altura: 130,
        lido: false,
        dataLeitura: null,
        nota: null,
        resenha: ""
    },
    {
        id: 7,
        prateleiraId: 2,
        titulo: "A sombra dos deuses",
        autor: "John Gwynne",
        paginas: 568,
        altura: 100,
        lido: true,
        dataLeitura: "2026-01-25",
        nota: 4,
        resenha: ""
    },
    {
        id: 8,
        prateleiraId: 2,
        titulo: "A guerra da papoula",
        autor: "R. F. Kuang",
        paginas: 510,
        altura: 90,
        lido: false,
        dataLeitura: null,
        nota: null,
        resenha: ""
    },
    {
        id: 9,
        prateleiraId: 3,
        titulo: "A paciente silenciosa",
        autor: "Alex Michaelides",
        paginas: 349,
        altura: 100,
        lido: true,
        dataLeitura: "2023-06-23",
        nota: 5,
        resenha: ""
    },
    {
        id: 10,
        prateleiraId: 3,
        titulo: "O segredo de Chimneys",
        autor: "Agatha Christie",
        paginas: 302,
        altura: 120,
        lido: false,
        dataLeitura: null,
        nota: null,
        resenha: ""
    },
    {
        id: 11,
        prateleiraId: 3,
        titulo: "Morte no Nilo",
        autor: "Agatha Christie",
        paginas: 318,
        altura: 90,
        lido: true,
        dataLeitura: "2022-01-09",
        nota: 5,
        resenha: ""
    },
    {
        id: 12,
        prateleiraId: 3,
        titulo: "Irebu",
        autor: "Larissa Brasil",
        paginas: 300,
        altura: 90,
        lido: false,
        dataLeitura: null,
        nota: null,
        resenha: ""
    }
]
// Início da etapa 4 é essa chave storage
const CHAVE_STORAGE = "estante-virtual-dados";

function salvarDados() {
    const dados = { prateleiras: prateleiras, livros: livros };
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(dados));
}

function carregarDados(){
    try {
        const texto = localStorage.getItem(CHAVE_STORAGE);
        if (texto) {
            return JSON.parse(texto)
        }
    } catch(erro) {
        console.error("Não foi possível ler os dados salvos:", erro);
    } 
    return { prateleiras: prateleirasIniciais, livros: livrosIniciais };
}

const dadosAtuais = carregarDados();
let prateleiras = dadosAtuais.prateleiras;
let livros = dadosAtuais.livros;

// Feito na etapa 3
function criarLivro(livro){
    const el = document.createElement("div");
    el.classList.add("livro", livro.lido ? "lido" : "nao-lido");
    el.textContent = livro.titulo;
    el.style.setProperty("--altura", livro.altura + "px");
    el.style.setProperty("--largura", calcularLargura(livro.paginas) + "px");

    el.addEventListener("click", function(){
        abrirModal(livro);
    });
    return el;
};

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
        const novoNome = prompt("Novo nome de prateleira:", prateleira.nome);
        if (novoNome !== null && novoNome.trim() !== "") {
            prateleira.nome = novoNome.trim();
            salvarDados();
            renderizarEstante();
        }
    })

    const btnRemover = document.createElement("button");
    btnRemover.textContent = "Remover";
    btnRemover.addEventListener("click", function() {
        if (livrosDaPrateleira.length > 0) {
            alert("Só é possível remover prateleiras vazias. Mova ou remova os livros antes.");
            return
        }
        if (confirm('Remover a prateleira "' + prateleira.nome + '"?')) {
            const posicao = prateleiras.indexOf(prateleira);
            prateleiras.splice(posicao, 1);
            salvarDados();
            renderizarEstante();
        }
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

renderizarEstante();

//Etapa 5a: adicionar livro
const modalForm = document.getElementById("modal-form");
const form = document.getElementById("form-livro");
const campoLido = document.getElementById("campo-lido");
const camposLeitura = document.getElementById("campos-leitura");
let livroEmEdicao = null;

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

form.addEventListener("submit", function(event) {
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

    if (livroEmEdicao) {
        Object.assign(livroEmEdicao, dados);
    } else {
        dados.id = Date.now();
        dados.altura = Math.floor(Math.random() * 41) + 90;
        livros.push(dados);
    }

    salvarDados();
    renderizarEstante();
    fecharFormulario();
})
modalForm.addEventListener("click", function(event){
    if (event.target === modalForm) {
        fecharFormulario();
    };
});
document.addEventListener("keydown", function(event){
    if (event.key === "Escape") {
        fecharFormulario();
    };
});
//Etapa 5b
document.getElementById("modal-editar").addEventListener("click", function() {
    fecharModal();
    abrirFormulario(livroAberto);
});
//Etapa 5c
document.getElementById("modal-remover").addEventListener("click", function () {
    if (confirm('Remover "' + livroAberto.titulo + '" da estante?')) {
        const posicao = livros.indexOf(livroAberto);
        livros.splice(posicao, 1);
        salvarDados();
        renderizarEstante();
        fecharModal();
    }
});
// Etapa 5d
document.getElementById("btn-nova-prateleira").addEventListener("click", function() {
    const nome = prompt("Nome da nova prateleira:");
    if (nome !== null && nome.trim() !== "") {
        prateleiras.push({ id: Date.now(), nome: nome.trim() });
        salvarDados();
        renderizarEstante();
    }
});
//Exportar importar JSON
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

const inputArquivo = document.getElementById("arquivo-importar");

document.getElementById("btn-importar").addEventListener("click", function() {
    inputArquivo.click();
});

inputArquivo.addEventListener("change", function () {
    const arquivo = inputArquivo.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = function () {
        importarDados(leitor.result);
        inputArquivo.value = "";
    };
    leitor.readAsText(arquivo);
});

function importarDados(texto) {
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

    prateleiras = dados.prateleiras;
    livros = dados.livros;
    salvarDados();
    renderizarEstante();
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
