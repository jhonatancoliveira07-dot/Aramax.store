const produtos = [
{ id: 1, nome: "Fonte Real Corsair VS600 80Plus White Bivolt", preco: 499.90, imagem: "./produtos/Fonte Real Corsair VS600 80Plus White Bivolt.webp" },
{ id: 2, nome: "Gabinete Gamer Lian Li Vector V100 Mid-Tower", preco: 419.90, imagem: "./produtos/Gabinete Gamer Lian Li Vector V100 Mid-Tower.webp" },
{ id: 3, nome: "Kingston DDR4 Fury Beast Memória 4Gb", preco: 99999.00, imagem: "./produtos/Kingston DDR4 Fury Beast Memória.webp" },
{ id: 4, nome: "Placa de Vídeo Pcyes AMD Radeon RX 550 4GB GDDR5", preco: 679.90, imagem: "./produtos/Placa de Vídeo Pcyes AMD Radeon RX 550 4GB GDDR5.webp" },
{ id: 5, nome: "Placa Mãe MSI A520M-A PRO AM4", preco: 357.50, imagem: "./produtos/Placa Mãe MSI A520M-A PRO AM4.jpg" },
{ id: 6, nome: "Processador AMD Ryzen 5 5600GT 3.6GHz (4.6GHz Turbo) Cache 19MB 6 Núcleos", preco: 1369.00, imagem: "./produtos/Processador AMD Ryzen.jpg" }
];

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

const vitrineEl = document.getElementById("vitrine");
const listaCarrinhoEl = document.getElementById("lista-carrinho");
const valorTotalEl = document.getElementById("valor-total");
const btnFinalizarEl = document.getElementById("btn-finalizar");
const mensagemCarrinhoEl = document.getElementById("mensagem-carrinho");

const checkoutSecaoEl = document.getElementById("checkout");
const checkoutTotalEl = document.getElementById("checkout-total");
const formCheckoutEl = document.getElementById("form-checkout");
const inputCepEl = document.getElementById("input-cep");
const btnBuscarCepEl = document.getElementById("btn-buscar-cep");
const feedbackCepEl = document.getElementById("feedback-cep");
const inputRuaEl = document.getElementById("input-rua");
const inputBairroEl = document.getElementById("input-bairro");
const inputCidadeUfEl = document.getElementById("input-cidade-uf");
const inputNumeroEl = document.getElementById("input-numero");
const confirmacaoPedidoEl = document.getElementById("confirmacao-pedido");

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function salvarCarrinho() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function calcularTotal() {
  return carrinho.reduce((soma, item) => soma + item.preco, 0);
}

function renderizarProdutos() {
  vitrineEl.innerHTML = "";

  produtos.forEach((produto) => {
    const card = document.createElement("article");
    card.className = "card";

    card.innerHTML = `
      <img src="${produto.imagem}" alt="${produto.nome}" />
      <h3>${produto.nome}</h3>
      <p class="preco">${formatarMoeda(produto.preco)}</p>
      <button type="button" data-id="${produto.id}">Adicionar ao Carrinho</button>
    `;

    const botao = card.querySelector("button");
    botao.addEventListener("click", () => adicionarAoCarrinho(produto.id));

    vitrineEl.appendChild(card);
  });
}

function adicionarAoCarrinho(idProduto) {
  const produtoEncontrado = produtos.find((item) => item.id === idProduto);
  if (!produtoEncontrado) return;

  carrinho.push({ ...produtoEncontrado, uid: Date.now() + Math.random() });
  salvarCarrinho();
  renderizarCarrinho();
  mensagemCarrinhoEl.textContent = "";
}

function removerDoCarrinho(uid) {
  carrinho = carrinho.filter((item) => item.uid !== uid);
  salvarCarrinho();
  renderizarCarrinho();
}

function renderizarCarrinho() {
  listaCarrinhoEl.innerHTML = "";

  if (carrinho.length === 0) {
    listaCarrinhoEl.innerHTML = "<li>Seu carrinho está vazio.</li>";
    btnFinalizarEl.disabled = true;
    valorTotalEl.textContent = formatarMoeda(0);
    return;
  }

  carrinho.forEach((item) => {
    const li = document.createElement("li");
    li.className = "item-carrinho";
    li.innerHTML = `
      <span>${item.nome} — <strong>${formatarMoeda(item.preco)}</strong></span>
      <button type="button" class="btn-remover">Remover</button>
    `;

    li.querySelector(".btn-remover").addEventListener("click", () => removerDoCarrinho(item.uid));
    listaCarrinhoEl.appendChild(li);
  });

  const total = calcularTotal();
  valorTotalEl.textContent = formatarMoeda(total);
  checkoutTotalEl.textContent = formatarMoeda(total);
  btnFinalizarEl.disabled = false;
}

btnFinalizarEl.addEventListener("click", () => {
  if (carrinho.length === 0) {
    mensagemCarrinhoEl.textContent = "Adicione pelo menos 1 item antes de finalizar.";
    return;
  }
  checkoutSecaoEl.classList.remove("oculto");
  confirmacaoPedidoEl.classList.add("oculto");
  checkoutSecaoEl.scrollIntoView({ behavior: "smooth" });
});

async function buscarEndereco(cep) {
  const cepLimpo = cep.replace(/\D/g, "");
  feedbackCepEl.textContent = "";

  if (!/^\d{8}$/.test(cepLimpo)) {
    feedbackCepEl.textContent = "Digite um CEP válido com 8 dígitos numéricos.";
    return;
  }

  try {
    btnBuscarCepEl.disabled = true;
    btnBuscarCepEl.textContent = "Buscando...";

    const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
    if (!resposta.ok) {
    throw new Error("Falha na comunicação com o serviço de CEP.");
    }

    const dados = await resposta.json();
    if (dados.erro) {
    feedbackCepEl.textContent = "CEP não encontrado.";
      inputRuaEl.value = "";
      inputBairroEl.value = "";
      inputCidadeUfEl.value = "";
      return;
    }

    inputRuaEl.value = dados.logradouro || "";
    inputBairroEl.value = dados.bairro || "";
    inputCidadeUfEl.value = dados.localidade && dados.uf ? `${dados.localidade}/${dados.uf}` : "";
    inputNumeroEl.focus();
  } catch (erro) {
    feedbackCepEl.textContent = "Erro ao consultar o CEP. Tente novamente.";
  } finally {
    btnBuscarCepEl.disabled = false;
    btnBuscarCepEl.textContent = "Buscar CEP";
  }
}

btnBuscarCepEl.addEventListener("click", () => {
  buscarEndereco(inputCepEl.value);
});

formCheckoutEl.addEventListener("submit", (event) => {
  event.preventDefault();

  if (carrinho.length === 0) {
    feedbackCepEl.textContent = "Seu carrinho está vazio.";
    return;
  }

  const totalPedido = formatarMoeda(calcularTotal());
  const rua = inputRuaEl.value.trim();
  const numero = inputNumeroEl.value.trim();
  const cidadeUf = inputCidadeUfEl.value.trim();

  confirmacaoPedidoEl.textContent = `Compra realizada com sucesso! Seu pedido no valor de ${totalPedido} será enviado para ${rua}, ${numero} - ${cidadeUf}.`;
  confirmacaoPedidoEl.classList.remove("oculto");

  carrinho = [];
  localStorage.removeItem("carrinho");
  renderizarCarrinho();
  formCheckoutEl.reset();
});

renderizarProdutos();
renderizarCarrinho();
