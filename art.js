// Cômodos e os tipos de objeto de cada um. Os modelos ficam em tools/models/ e as imagens saem de tools/build-art.js.
const ROOMS = [
  ['Quarto', 'Gatinho,Ursinho,Despertador,Livro,Quadro,Novelo,Vela,Luminária,Meias,Fone,Videogame,Boneca,Planta,Almofada,Manta,Pantufas,Pijama,Cubo mágico'],
  ['Cozinha', 'Frigideira,Panela,Chaleira,Saleiro,Colher,Pote de mel,Faca,Café,Enlatado,Tomate,Queijo,Pão,Cenoura,Pano de prato,Luva térmica,Tábua,Leite,Cereal,Rolo'],
  ['Banheiro', 'Sabonete,Escova de dente,Loção,Papel higiênico,Esponja,Barbeador,Espelho,Balde,Batom,Pente,Desentupidor,Pato,Toalha,Tapete,Perfume,Creme dental'],
  ['Sala', 'Gatinho,Televisão,Rádio,Câmera,Telefone,Vaso,Buquê,Guitarra,Relógio,Dado,Trompete,Vela,Quadro,Almofada,Manta,Controle,Revista,Disco'],
  ['Escritório', 'Notebook,Lápis,Tesoura,Mochila,Microscópio,Impressora,Lupa,Pasta,Maleta,Régua,Troféu,Globo,Livro,Caderno,Calculadora,Teclado,Post-it,Café'],
  ['Varanda', 'Gatinho,Cacto,Margarida,Girassol,Cogumelo,Cesta,Joaninha,Borboleta,Luvas,Lanterna,Rosa,Balde,Planta,Regador,Pá,Passarinho,Caracol,Almofada,Manta'],
  ['Closet', 'Camiseta,Vestido,Calça,Chapéu,Boné,Coroa,Salto alto,Tênis,Bota,Bolsa,Anel,Cachecol,Casaco,Óculos,Gravata,Cabide,Caixa,Relógio de pulso,Meias'],
  ['Natal', 'Gatinho,Pinheiro,Presente,Estrela,Boneco de neve,Sino,Biscoito,Bala,Floco de neve,Trenó,Laço,Pirulito,Meia de Natal,Guirlanda,Festão,Bola de Natal,Gorro,Rena'],
  ['Piquenique', 'Maçã,Banana,Melancia,Morango,Uva,Pizza,Hambúrguer,Sanduíche,Cupcake,Rosquinha,Sorvete,Suco,Refrigerante,Cesta,Guardanapo,Prato,Garrafa,Abacaxi,Formiga'],
  ['Praia', 'Concha,Guarda-sol,Óculos de sol,Biquíni,Bermuda,Caranguejo,Coral,Boia,Snorkel,Pipa,Bola,Coco,Drinque,Chinelo,Toalha,Protetor solar,Prancha,Estrela-do-mar'],
].map(([name, kinds]) => ({ name, kinds: kinds.split(',') }));
