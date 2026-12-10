/* ==========================================================================
   PORTFÓLIO – João Luís Anzolin Oliveira
   ==========================================================================

   ÍNDICE (use Ctrl+F no número, ex.: "[03]")

   [01] Modais dos projetos (abrir, fechar, teclado)
   [02] Carrossel de projetos (setas, arrastar com o mouse, bolinhas)
   [03] Filtros de projetos por categoria
   [04] Animação ao rolar a página
   [05] Menu mobile (hambúrguer)
   [06] Destaque do item de menu da seção atual
   ========================================================================== */


/* ==========================================================================
   [01] MODAIS DOS PROJETOS
   ========================================================================== */

let elementoQueAbriuModal = null;

// Lista os elementos clicáveis dentro do modal (para o foco não "escapar" dele)
function elementosFocaveis(modal) {
    const selecao = 'a[href], button:not([disabled]), textarea, input, select, iframe, [tabindex]:not([tabindex="-1"])';
    return Array.from(modal.querySelectorAll(selecao))
        .filter(elemento => elemento.offsetParent !== null);
}

// Mantém o Tab circulando apenas dentro do modal aberto
document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Tab") return;

    const modalAberto = document.querySelector('.modal[aria-hidden="false"]');
    if (!modalAberto) return;

    const focaveis = elementosFocaveis(modalAberto);
    if (!focaveis.length) return;

    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];

    if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
    }
});

function abrirModal(modal, gatilho) {
    elementoQueAbriuModal = gatilho;

    modal.style.display = "block";
    modal.setAttribute("aria-hidden", "false");

    // Vídeos só carregam quando o modal abre (deixa o site mais leve)
    modal.querySelectorAll("iframe").forEach(iframe => {
        if (iframe.dataset.src) {
            iframe.src = iframe.dataset.src;
        }
    });

    setTimeout(() => {
        const botaoFechar = modal.querySelector(".fechar");
        if (botaoFechar) botaoFechar.focus();
    }, 100);
}

function fecharModal(modal) {
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");

    // Limpar o src para o vídeo parar de tocar
    modal.querySelectorAll("iframe").forEach(iframe => {
        iframe.src = "";
    });

    if (elementoQueAbriuModal) {
        elementoQueAbriuModal.focus();
    }
}

// Botões "Ver Projeto"
document.querySelectorAll("[data-modal-target]").forEach(botao => {
    botao.addEventListener("click", () => {
        const modal = document.getElementById(botao.dataset.modalTarget);
        if (modal) abrirModal(modal, botao);
    });
});

// Botão "×"
document.querySelectorAll("[data-modal-close]").forEach(botao => {
    botao.addEventListener("click", () => {
        const modal = botao.closest(".modal");
        if (modal) fecharModal(modal);
    });
});

// Clique no fundo escuro fecha o modal
window.addEventListener("click", (evento) => {
    document.querySelectorAll(".modal").forEach(modal => {
        if (evento.target === modal) fecharModal(modal);
    });
});

// Tecla Esc fecha o modal
window.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") return;

    document.querySelectorAll(".modal").forEach(modal => {
        if (modal.style.display === "block") fecharModal(modal);
    });
});


/* ==========================================================================
   [02] CARROSSEL DE PROJETOS
   ========================================================================== */

const carrossel = document.getElementById("projetos-grid");
const setaAnterior = document.querySelector(".carrossel-seta-anterior");
const setaProxima = document.querySelector(".carrossel-seta-proxima");
const containerDots = document.getElementById("carrossel-dots");

// Estado do carrossel (o filtro muda a lista de cards visíveis)
let todosCards = [];
let cards = [];
let dots = [];

function distanciaDeUmCard() {
    const card = carrossel.querySelector(".projeto-card:not([hidden])");
    const gap = 30;
    return card ? card.offsetWidth + gap : 0;
}

// Marca a bolinha do card que está mais perto do centro
function atualizarDotAtivo() {
    if (!dots.length) return;

    const centroCarrossel = carrossel.scrollLeft + carrossel.clientWidth / 2;
    let indiceMaisProximo = 0;
    let menorDistancia = Infinity;

    cards.forEach((card, indice) => {
        const centroCard = card.offsetLeft + card.offsetWidth / 2;
        const distancia = Math.abs(centroCard - centroCarrossel);

        if (distancia < menorDistancia) {
            menorDistancia = distancia;
            indiceMaisProximo = indice;
        }
    });

    dots.forEach((dot, indice) => {
        dot.classList.toggle("ativo", indice === indiceMaisProximo);
        dot.setAttribute("aria-selected", indice === indiceMaisProximo ? "true" : "false");
    });
}

// Cria uma bolinha para cada card visível
function montarDots() {
    if (!containerDots) return;
    containerDots.innerHTML = "";

    cards.forEach((card, indice) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carrossel-dot";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Ir para o projeto ${indice + 1} de ${cards.length}`);

        dot.addEventListener("click", () => {
            card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        });

        containerDots.appendChild(dot);
    });

    dots = Array.from(containerDots.children);
    atualizarDotAtivo();
}

if (carrossel) {

    todosCards = Array.from(carrossel.querySelectorAll(".projeto-card"));
    cards = todosCards;

    // Setas
    if (setaAnterior) {
        setaAnterior.addEventListener("click", () => {
            carrossel.scrollBy({ left: -distanciaDeUmCard(), behavior: "smooth" });
        });
    }

    if (setaProxima) {
        setaProxima.addEventListener("click", () => {
            carrossel.scrollBy({ left: distanciaDeUmCard(), behavior: "smooth" });
        });
    }

    // Arrastar com o mouse
    let arrastando = false;
    let posicaoInicialX = 0;
    let scrollInicial = 0;

    carrossel.addEventListener("mousedown", (evento) => {
        arrastando = true;
        carrossel.classList.add("arrastando");
        posicaoInicialX = evento.pageX;
        scrollInicial = carrossel.scrollLeft;
    });

    window.addEventListener("mousemove", (evento) => {
        if (!arrastando) return;
        evento.preventDefault();
        carrossel.scrollLeft = scrollInicial - (evento.pageX - posicaoInicialX);
    });

    window.addEventListener("mouseup", () => {
        arrastando = false;
        carrossel.classList.remove("arrastando");
    });

    // Atualiza a bolinha ativa ao rolar (uma vez por quadro, para não pesar)
    let atualizacaoPendente = false;

    carrossel.addEventListener("scroll", () => {
        if (atualizacaoPendente) return;
        atualizacaoPendente = true;

        requestAnimationFrame(() => {
            atualizarDotAtivo();
            atualizacaoPendente = false;
        });
    });

    window.addEventListener("resize", atualizarDotAtivo);

    montarDots();
}


/* ==========================================================================
   [03] FILTROS DE PROJETOS POR CATEGORIA
   Cada card tem data-categoria="audiovisual", "design" ou "web"
   (pode ter mais de uma, separadas por espaço).
   ========================================================================== */

const botoesFiltro = document.querySelectorAll(".filtro-btn");

function filtrarProjetos(categoria) {
    todosCards.forEach(card => {
        const categorias = (card.dataset.categoria || "").split(" ");
        card.hidden = !(categoria === "todos" || categorias.includes(categoria));
    });

    cards = todosCards.filter(card => !card.hidden);
    carrossel.scrollTo({ left: 0, behavior: "instant" });

    botoesFiltro.forEach(botao => {
        const ativo = botao.dataset.filtro === categoria;
        botao.classList.toggle("ativo", ativo);
        botao.setAttribute("aria-pressed", String(ativo));
    });

    montarDots();
}

if (carrossel) {
    botoesFiltro.forEach(botao => {
        botao.addEventListener("click", () => filtrarProjetos(botao.dataset.filtro));
    });
}


/* ==========================================================================
   [04] ANIMAÇÃO AO ROLAR A PÁGINA
   Elementos com a classe "revelar" aparecem quando entram na tela.
   ========================================================================== */

const elementosRevelar = document.querySelectorAll(".revelar");

function revelarElementos() {
    elementosRevelar.forEach(elemento => {
        const topoElemento = elemento.getBoundingClientRect().top;

        if (topoElemento < window.innerHeight - 50) {
            elemento.classList.add("ativo");
        }
    });
}

window.addEventListener("scroll", revelarElementos);
revelarElementos();


/* ==========================================================================
   [05] MENU MOBILE (HAMBÚRGUER)
   ========================================================================== */

const botaoHamburguer = document.querySelector(".menu-hamburguer");
const menuPrincipal = document.getElementById("menu-principal");

if (botaoHamburguer && menuPrincipal) {

    function alternarMenu(forcarFechado = false) {
        const estavaAberto = menuPrincipal.classList.contains("aberto");
        const novoEstado = forcarFechado ? false : !estavaAberto;

        menuPrincipal.classList.toggle("aberto", novoEstado);
        botaoHamburguer.setAttribute("aria-expanded", String(novoEstado));
        botaoHamburguer.innerHTML = novoEstado
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
    }

    botaoHamburguer.addEventListener("click", () => alternarMenu());

    // Clicar em um link fecha o menu
    menuPrincipal.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => alternarMenu(true));
    });

    // Ao voltar para tela grande, o menu fecha
    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) alternarMenu(true);
    });
}


/* ==========================================================================
   [06] DESTAQUE DO MENU (seção atual em vermelho)
   ========================================================================== */

const secoesComId = document.querySelectorAll("main section[id], footer[id]");
const linksNav = document.querySelectorAll("nav a");

function marcarLinkAtivo(idSecao) {
    linksNav.forEach(link => {
        link.classList.toggle("ativo", link.getAttribute("href") === `#${idSecao}`);
    });
}

if (secoesComId.length && linksNav.length) {

    const listaSecoes = Array.from(secoesComId);

    function atualizarLinkAtivo() {
        const linhaDeReferencia = window.scrollY + window.innerHeight * 0.35;
        const chegouAoFim =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

        let secaoAtual = listaSecoes[0];

        if (chegouAoFim) {
            secaoAtual = listaSecoes[listaSecoes.length - 1];
        } else {
            listaSecoes.forEach(secao => {
                if (secao.offsetTop <= linhaDeReferencia) secaoAtual = secao;
            });
        }

        marcarLinkAtivo(secaoAtual.id);
    }

    window.addEventListener("scroll", atualizarLinkAtivo);
    window.addEventListener("resize", atualizarLinkAtivo);
    atualizarLinkAtivo();
}
