const CHAVE_STORAGE = "abc_tech_carrinho_v1";

const CATALOGO = [
  { id: 1, nome: "Camiseta Básica Algodão", preco: 59.9, estoque: 8 },
  { id: 2, nome: "Caneca Cerâmica Artesanal", preco: 34.5, estoque: 5 },
  { id: 3, nome: "Ecobag Reforçada", preco: 24.0, estoque: 12 },
  { id: 4, nome: "Caderno Capa Dura A5", preco: 42.0, estoque: 6 }
];

let carrinho = carregarCarrinhoStorage();

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function salvarCarrinhoStorage(lista) {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista));
}

function carregarCarrinhoStorage() {
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE);
    return salvo ? JSON.parse(salvo) : [];
  } catch {
    return [];
  }
}

function adicionarAoCarrinho(produtoId, quantidadeDesejada = 1) {
  const produtoCatalogo = CATALOGO.find((item) => item.id === produtoId);
  if (!produtoCatalogo) return;

  const itemExistente = carrinho.find((item) => item.id === produtoId);
  const quantidadeAtual = itemExistente ? itemExistente.quantidade : 0;
  const novaQuantidade = quantidadeAtual + quantidadeDesejada;

  if (novaQuantidade > produtoCatalogo.estoque) {
    alert(`Limite de estoque atingido para "${produtoCatalogo.nome}" (${produtoCatalogo.estoque} un.).`);
    return;
  }

  if (itemExistente) {
    itemExistente.quantidade = novaQuantidade;
  } else {
    carrinho.push({
      id: produtoCatalogo.id,
      nome: produtoCatalogo.nome,
      preco: produtoCatalogo.preco,
      quantidade: quantidadeDesejada,
      estoque: produtoCatalogo.estoque
    });
  }

  salvarCarrinhoStorage(carrinho);
  renderizarCarrinho();
}

function alterarQuantidade(produtoId, delta) {
    const item = carrinho.find((prod) => prod.id === produtoId);
    if (!item) return;
  
    const novaQuantidade = item.quantidade + delta;
  
    if (novaQuantidade <= 0) {
      removerDoCarrinho(produtoId);
      return;
    }
  
    if (novaQuantidade > item.estoque) {
      alert(`Quantidade máxima em estoque: ${item.estoque} unidades.`);
      return;
    }
  
    item.quantidade = novaQuantidade;
    salvarCarrinhoStorage(carrinho);
    renderizarCarrinho();
  }

function removerDoCarrinho(produtoId) {
  carrinho = carrinho.filter((item) => item.id !== produtoId);
  salvarCarrinhoStorage(carrinho);
  renderizarCarrinho();
}

function carregarCarrinhoStorage() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE));
      if (!Array.isArray(salvo)) return [];
  
      return salvo
        .map((item) => {
          const produto = CATALOGO.find((p) => p.id === item.id);
          const quantidade = Number(item.quantidade);
          if (!produto || !Number.isInteger(quantidade) || quantidade <= 0) return null;
  
          return {
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            estoque: produto.estoque,
            quantidade: Math.min(quantidade, produto.estoque)
          };
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }

function renderizarCatalogo() {
  const container = document.getElementById("lista-produtos");
  container.innerHTML = "";

  CATALOGO.forEach((produto) => {
    const card = document.createElement("article");
    card.className = "card-produto";
    card.innerHTML = `
      <div>
        <h3>${produto.nome}</h3>
        <p class="preco">${formatarMoeda(produto.preco)}</p>
        <p class="estoque">Estoque disponível: ${produto.estoque}</p>
      </div>
      <button type="button" class="btn-adicionar" data-acao="adicionar" data-id="${produto.id}">
        Adicionar ao carrinho
      </button>
    `;
    container.appendChild(card);
  });
}

function renderizarCarrinho() {
  const listaEl = document.getElementById("itens-carrinho");
  const resumoEl = document.getElementById("resumo-carrinho");

  if (carrinho.length === 0) {
    listaEl.innerHTML = `<p class="mensagem-vazio">Seu carrinho está vazio no momento.</p>`;
    resumoEl.innerHTML = `<p><strong>Total de itens:</strong> 0</p><p><strong>Subtotal:</strong> ${formatarMoeda(0)}</p>`;
    return;
  }

  listaEl.innerHTML = carrinho
    .map(
      (item) => `
      <div class="item-carrinho">
        <strong>${item.nome}</strong>
        <span class="item-subtotal">${formatarMoeda(item.preco)} cada • Subtotal: <strong>${formatarMoeda(item.preco * item.quantidade)}</strong></span>
        <div class="controles-qtd">
          <button type="button" class="btn-qtd" data-acao="diminuir" data-id="${item.id}" aria-label="Diminuir quantidade de ${item.nome}">−</button>
          <span class="qtd-valor">${item.quantidade}</span>
          <button type="button" class="btn-qtd" data-acao="aumentar" data-id="${item.id}" aria-label="Aumentar quantidade de ${item.nome}">+</button>
          <button type="button" class="btn-remover" data-acao="remover" data-id="${item.id}">Remover</button>
        </div>
      </div>
    `
    )
    .join("");

  const resumo = calcularResumoCarrinho(carrinho);
  resumoEl.innerHTML = `
    <p><strong>Total de itens:</strong> ${resumo.totalItens}</p>
    <p><strong>Subtotal:</strong> ${formatarMoeda(resumo.subtotal)}</p>
  `;
}

document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-acao]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
  
    if (btn.dataset.acao === "adicionar") adicionarAoCarrinho(id, 1);
    if (btn.dataset.acao === "diminuir") alterarQuantidade(id, -1);
    if (btn.dataset.acao === "aumentar") alterarQuantidade(id, +1);
    if (btn.dataset.acao === "remover") removerDoCarrinho(id);
  });
  
  function calcularResumoCarrinho(lista) {
  return lista.reduce(
    (acc, item) => {
      acc.totalItens += item.quantidade;
      acc.subtotal += item.preco * item.quantidade;
      return acc;
    },
    { totalItens: 0, subtotal: 0 }
  );
}

renderizarCatalogo();
renderizarCarrinho();