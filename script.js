
const vitrine = document.getElementById("vitrine")








const produto = [
    {id: 1, nome: "Processador Ryzen 5600GT", preço: 1309.99, imagem:"./produtos/produto-1(Ryzen).jpg",}

]

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || []

