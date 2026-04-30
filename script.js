window.onload = () => {
  navegar("home.html");
  verificarSessao();
  carregarCarrinho();
};

function navegar(pagina) {
  const conteudo = document.getElementById("conteudo");
  const loader = document.getElementById("loader");

  // 1. Inicia animação de saída
  conteudo.classList.remove("slide-in");
  conteudo.classList.add("slide-out");

  // 2. Mostra o loader
  loader.style.display = "block";

  // Pequeno tempo para a animação de saída terminar
  setTimeout(() => {
    fetch(pagina)
      .then((response) => {
        if (!response.ok) throw new Error("Erro ao carregar");
        return response.text();
      })
      .then((html) => {
        // 3. Troca o conteúdo
        conteudo.innerHTML = html;

        // 4. Inicia animação de entrada
        conteudo.classList.remove("slide-out");
        conteudo.classList.add("slide-in");
        if (pagina.includes("home.html")) {
          carregarProdutosDaPlanilha();
        }

        carregarHorariosDeFuncionamento();
      })
      .catch((err) => {
        conteudo.innerHTML = "<h2>Erro 404</h2><p>Página não encontrada.</p>";
        conteudo.classList.remove("slide-out");
        conteudo.classList.add("slide-in");
      })
      .finally(() => {
        loader.style.display = "none";
      });
  }, 400);
}

// --- Lógica de Modal e Auth ---

function abrirModal(tipo) {
  const modal = document.getElementById("modalAuth");
  const container = document.getElementById("form-container");
  modal.style.display = "block";

  if (tipo === "cadastro") {
    container.innerHTML = `
            <div class="titulo-grupo">
            <img src="logo 3.png" alt="Logo do Sabor e Arte" class="titulo-logo" />
            <h3>Criar Conta</h3>
            </div>
            <div class="input-group"><input type="text" required id="reg-nome" placeholder=""><label>Nome</label></div>
            <div class="input-group"><input type="text" required id="reg-telefone" placeholder="" oninput="mascaraTelefone(this)"><label>Telefone</label></div>
            <div class="input-group"><input type="endereco" required id="reg-endereco" placeholder=""><label>Endereço</label></div>
            <div class="input-group"><input type="email" required id="reg-email" placeholder=""><label>Email</label></div>
            <div class="input-group"><input type="password" required id="reg-senha" placeholder=""><label>Senha</label></div>
            <button onclick="registrar()">Cadastrar</button>
            <button class="btn-limpar" onclick="limparFormulario(['reg-nome', 'reg-email', 'reg-endereco', 'reg-senha', 'reg-telefone'])">Limpar Campos</button>
        `;
  } else {
    container.innerHTML = `
            <div class="titulo-grupo">
            <img src="logo 3.png" alt="Logo do Sabor e Arte" class="titulo-logo" />
            <h3>Login</h3>
            </div>
            <div class="input-group"><input type="email" id="log-email" placeholder=""><label>Email</label></div>
            <div class="input-group"><input type="password" id="log-senha" placeholder=""><label>Senha</label></div>
            <button onclick="login()">Entrar</button>
            <button class="btn-limpar" onclick="limparFormulario(['log-email', 'log-senha'])">Limpar Campos</button>
        `;
  }
}

// Função de Máscara (adicione esta função)
function mascaraTelefone(input) {
  let v = input.value.replace(/\D/g, ""); // Remove tudo que não é dígito
  if (v.length > 11) v = v.slice(0, 11); // Limita a 11 dígitos

  if (v.length > 10) {
    v = v.replace(/^(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  } else if (v.length > 5) {
    v = v.replace(/^(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
  } else if (v.length > 2) {
    v = v.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
  } else {
    v = v.replace(/^(\d*)/, "($1");
  }
  input.value = v;
}

// Função para limpar os campos informados
function limparFormulario(ids) {
  ids.forEach((id) => {
    document.getElementById(id).value = "";
  });
  alert("Limpo com sucesso!");
}

function fecharModal() {
  document.getElementById("modalAuth").style.display = "none";
}

// Salva o usuário no "banco" (localStorage)
function registrar() {
  const nome = document.getElementById("reg-nome").value;
  const email = document.getElementById("reg-email").value;
  const endereco = document.getElementById("reg-endereco").value;
  const telefone = document.getElementById("reg-telefone").value;
  const senha = document.getElementById("reg-senha").value;

  if (!nome || !email || !senha || !endereco || !telefone)
    return alert("Preencha todos os dados!");

  // Pega a lista existente ou cria uma nova
  const usuarios =
    JSON.parse(localStorage.getItem("usuarios_cadastrados")) || [];

  // Verifica se o email já existe
  if (usuarios.find((u) => u.email === email)) {
    return alert("Este e-mail já está cadastrado!");
  }

  const novoUsuario = { nome, email, endereco, senha, telefone };
  usuarios.push(novoUsuario);

  localStorage.setItem("usuarios_cadastrados", JSON.stringify(usuarios));
  alert("Cadastro realizado! Agora faça login.");
  abrirModal("login");
}

// Simula login comparando com os dados salvos
function login() {
  const emailInformado = document.getElementById("log-email").value;
  const senhaInformada = document.getElementById("log-senha").value;

  const usuarios =
    JSON.parse(localStorage.getItem("usuarios_cadastrados")) || [];
  const usuario = usuarios.find(
    (u) => u.email === emailInformado && u.senha === senhaInformada,
  );

  if (usuario) {
    localStorage.setItem("usuario_logado", JSON.stringify(usuario));
    fecharModal();
    location.reload();
    alert("Seja Bem vindo!");
  } else {
    alert("E-mail ou senha incorretos ou usuário não encontrado!");
  }
}

function logout() {
  localStorage.removeItem("usuario_logado");
  location.reload();
  alert("Volte Sempre!");
}

// Função para apagar a conta com confirmação
function excluirConta() {
  const logado = JSON.parse(localStorage.getItem("usuario_logado"));
  if (!logado) return;

  const confirmacao = confirm("Tem certeza que deseja apagar sua conta?");
  if (confirmacao) {
    let usuarios =
      JSON.parse(localStorage.getItem("usuarios_cadastrados")) || [];
    // Remove apenas o usuário que está logado da lista geral
    usuarios = usuarios.filter((u) => u.email !== logado.email);

    localStorage.setItem("usuarios_cadastrados", JSON.stringify(usuarios));
    localStorage.removeItem("usuario_logado");
    alert("Sua conta foi removida.");
    location.reload();
  }
}

function verificarSessao() {
  const logado = JSON.parse(localStorage.getItem("usuario_logado"));
  const authButtons = document.getElementById("auth-buttons");
  const userProfile = document.getElementById("user-profile");

  if (logado) {
    authButtons.style.display = "none";
    userProfile.style.display = "flex";
    userProfile.alignItems = "center";
    document.getElementById("user-name").innerText = `👤 ${logado.nome}`;
  }
}

function carregarHorariosDeFuncionamento() {
  const URL =
    "https://docs.google.com/spreadsheets/d/1SeyN6GxFcWqdhAVe1mqllKpfRXMkF6CgmBqeBU220ig/gviz/tq?tqx=out:json&sheet=Página2";

  fetch(URL)
    .then((res) => res.text())
    .then((text) => {
      const json = JSON.parse(text.substring(47).slice(0, -2));
      const rows = json.table.rows || [];

      const horarios = rows
        .slice(1) // Pula o cabeçalho
        .map((r) => ({
          dia: r.c[0]?.v || "",
          horario: r.c[1]?.v || "",
        }))
        .filter((item) => item.dia || item.horario);

      renderizarHorarios(horarios);
    })
    .catch((err) => {
      console.error("Erro ao carregar horários:", err);
      renderizarHorarios([]);
    });
}

function renderizarHorarios(horarios) {
  const containerSobre = document.getElementById("horarios-funcionamento");
  const containerFooter = document.getElementById("footer-horarios");

  const html =
    horarios.length > 0
      ? horarios
          .map(
            (item) => `
              <div class="horario-item">
                <strong>${item.dia}</strong>
                <span>${item.horario}</span>
              </div>
            `,
          )
          .join("")
      : `<p>Não foi possível carregar os horários no momento.</p>`;

  if (containerSobre) {
    containerSobre.innerHTML = html;
  }

  if (containerFooter) {
    containerFooter.innerHTML =
      horarios.length > 0
        ? horarios
            .map(
              (item) => `<p><strong>${item.dia}:</strong> ${item.horario}</p>`,
            )
            .join("")
        : `<p>Horários indisponíveis no momento.</p>`;
  }
}

let carrinho = [];
let produtosGlobais = [];

function carregarProdutosDaPlanilha() {
  const URL =
    "https://docs.google.com/spreadsheets/d/1SeyN6GxFcWqdhAVe1mqllKpfRXMkF6CgmBqeBU220ig/gviz/tq?tqx=out:json&sheet=Sheet1";

  fetch(URL)
    .then((res) => res.text())
    .then((text) => {
      const json = JSON.parse(text.substring(47).slice(0, -2));
      const rows = json.table.rows;

      const produtos = rows.map((r) => ({
        nome: r.c[0]?.v || "",
        preco: r.c[1]?.v || 0,
        descricao: r.c[2]?.v || "",
        img: r.c[3]?.v || "",
        categoria: r.c[4]?.v || "Outros",
      }));

      produtosGlobais = produtos;
      carregarProdutos(produtos);
    })
    .catch((err) => console.error("Erro:", err));
  atualizarCarrinho();
}

function carregarProdutos(produtos) {
  const container = document.getElementById("produtos");
  if (!container) return;

  container.innerHTML = "";

  produtos.forEach((p) => {
    if (!p.nome) return;

    const div = document.createElement("div");
    div.className = "produto";

    div.innerHTML = `
      <img src="${p.img}" alt="${p.nome}">
      <h3>${p.nome}</h3>
      <p>${p.descricao}</p>
      <p><b>R$ ${Number(p.preco).toFixed(2)}</b></p>
      <button onclick="addCarrinho('${p.nome}', ${p.preco})">
        Adicionar ao carrinho
      </button>
    `;

    container.appendChild(div);
  });
}

function filtrarCategoria(cat) {
  if (cat === "all") {
    carregarProdutos(produtosGlobais);
  } else {
    const filtrados = produtosGlobais.filter((p) => p.categoria === cat);
    carregarProdutos(filtrados);
  }
}

function buscarProduto(texto) {
  const filtrados = produtosGlobais.filter((p) =>
    p.nome.toLowerCase().includes(texto.toLowerCase()),
  );

  carregarProdutos(filtrados);
}

function addCarrinho(nome, preco) {
  const item = carrinho.find((i) => i.nome === nome);

  if (item) {
    item.qtd++;
  } else {
    carrinho.push({ nome, preco, qtd: 1 });
  }

  salvarCarrinho();
  atualizarCarrinho();
}

function atualizarCarrinho() {
  const lista = document.getElementById("listaCarrinho");
  const totalEl = document.getElementById("total");
  const countEl = document.getElementById("cart-count");

  lista.innerHTML = "";
  let total = 0;

  carrinho.forEach((item, index) => {
    total += item.preco * item.qtd;

    const li = document.createElement("li");
    li.innerHTML = `
      <label>${item.nome} - R$ ${item.preco} x ${item.qtd}</label>
      <br>
      <button onclick="diminuir(${index})" class="botao-controle"><img src="menos.png" alt="menos" class="controle-quantidade"></button>
      <button onclick="aumentar(${index})" class="botao-controle"><img src="mais.png" alt="mais" class="controle-quantidade"></button>
      <button onclick="remover(${index})" class="botao-apagar"><img src="lixo.png" alt="apagar" class="apagar-item"></button>
    `;

    lista.appendChild(li);
  });

  totalEl.innerText = total.toFixed(2);
  const totalItens = carrinho.reduce((soma, item) => soma + item.qtd, 0);
  countEl.innerText = totalItens;
}

function aumentar(index) {
  carrinho[index].qtd++;
  salvarCarrinho();
  atualizarCarrinho();
}

function diminuir(index) {
  carrinho[index].qtd--;

  if (carrinho[index].qtd <= 0) {
    carrinho.splice(index, 1);
  }

  salvarCarrinho();
  atualizarCarrinho();
}

function remover(index) {
  carrinho.splice(index, 1);
  salvarCarrinho();
  atualizarCarrinho();
}

function salvarCarrinho() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function carregarCarrinho() {
  const salvo = JSON.parse(localStorage.getItem("carrinho"));
  if (salvo) carrinho = salvo;
}

function toggleCarrinho() {
  const carrinhoEl = document.getElementById("carrinho");

  if (carrinhoEl.classList.contains("carrinho-fechado")) {
    carrinhoEl.classList.remove("carrinho-fechado");
    carrinhoEl.classList.add("carrinho-aberto");
  } else {
    carrinhoEl.classList.remove("carrinho-aberto");
    carrinhoEl.classList.add("carrinho-fechado");
  }
}

function finalizarPedido() {
  const logado = JSON.parse(localStorage.getItem("usuario_logado"));

  if (!logado) {
    alert("Você precisa estar logado para finalizar o pedido!");
    abrirModal("login");
    return;
  }

  if (carrinho.length === 0) return alert("Seu carrinho está vazio!");

  // Lógica de Saudação por Horário
  const hora = new Date().getHours();
  let saudacao;

  if (hora >= 6 && hora < 12) {
    saudacao = "Bom dia";
  } else if (hora >= 12 && hora < 18) {
    saudacao = "Boa tarde";
  } else if (hora >= 18 && hora < 24) {
    saudacao = "Boa noite";
  } else {
    saudacao = "Boa madrugada";
  }

  let mensagem = `${saudacao}! Quero fazer um pedido:%0A%0A`;
  mensagem += `*Cliente:* ${logado.nome}%0A`;
  mensagem += `*Endereço:* ${logado.endereco}%0A`;
  mensagem += `*Telefone:* ${logado.telefone}%0A`;
  mensagem += `----------------------------%0A`;

  carrinho.forEach((item) => {
    mensagem += `• ${item.nome} (x${item.qtd}) - R$ ${(item.preco * item.qtd).toFixed(2)}%0A`;
  });

  let total = carrinho.reduce((soma, item) => soma + item.preco * item.qtd, 0);
  mensagem += `----------------------------%0A`;
  mensagem += `*Total: R$ ${total.toFixed(2)}*`;

  const telefoneWhatsApp = "552140402015";
  window.open(`https://wa.me/${telefoneWhatsApp}?text=${mensagem}`, "_blank");
}

/*------------------------------------*/
// Funções Fale Conosco
/*------------------------------------*/
function limpar() {
  const nome = document.getElementById("nome");
  const mensagem = document.getElementById("mensagem");

  if (nome) nome.value = "";
  if (mensagem) mensagem.value = "";

  const estrelas = document.getElementsByName("star");
  estrelas.forEach((estrela) => (estrela.checked = false));
  alert("Limpo com sucesso!");
}

function enviar() {
  const nomeInput = document.getElementById("nome");
  if (!nomeInput || !nomeInput.value) {
    return alert("Por favor, preencha seu nome.");
  }

  alert("Obrigado, " + nomeInput.value + "! Sua mensagem foi enviada.");
  limpar();
}
