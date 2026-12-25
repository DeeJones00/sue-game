// Objetos: "código do Fluent Emoji" ou "código_rotação de cor". Os arquivos saem de tools/build-art.js.
const KINDS = {
  'Gatinho': ['gato-sentado', 'gato-dormindo', 'gato-brincando'], // desenhado em tools/cat.js
  'Ursinho': ['1f9f8', '1f9f8_300'], 'Despertador': ['23f0', '23f0_200'], 'Livro': ['1f4d5', '1f4d7', '1f4d8', '1f4d9'], 'Quadro': ['1f5bc'], 'Novelo': ['1f9f6', '1f9f6_120', '1f9f6_240'],
  'Vela': ['1f56f'], 'Lâmpada': ['1f4a1'], 'Meias': ['1f9e6', '1f9e6_140'], 'Fone': ['1f3a7'], 'Videogame': ['1f3ae', '1f3ae_100'], 'Boneca': ['1fa86', '1fa86_220'], 'Planta': ['1fab4'],
  'Frigideira': ['1f373'], 'Panela': ['1f372'], 'Chaleira': ['1fad6', '1fad6_210'], 'Saleiro': ['1f9c2'], 'Colher': ['1f944'], 'Pote de mel': ['1f36f'], 'Faca': ['1f52a'], 'Café': ['2615'],
  'Enlatado': ['1f96b', '1f96b_120'], 'Tomate': ['1f345'], 'Queijo': ['1f9c0'], 'Pão': ['1f35e'], 'Cenoura': ['1f955'],
  'Sabonete': ['1f9fc', '1f9fc_200'], 'Escova de dente': ['1faa5', '1faa5_210'], 'Loção': ['1f9f4', '1f9f4_180'], 'Papel higiênico': ['1f9fb'], 'Esponja': ['1f9fd'], 'Barbeador': ['1fa92', '1fa92_120'],
  'Espelho': ['1fa9e'], 'Balde': ['1faa3', '1faa3_150'], 'Batom': ['1f484', '1f484_290'], 'Pente': ['1faae', '1faae_90'], 'Desentupidor': ['1faa0'], 'Pato': ['1f986'],
  'Televisão': ['1f4fa'], 'Rádio': ['1f4fb'], 'Câmera': ['1f4f7'], 'Telefone': ['260e', '260e_200'], 'Vaso': ['1f3fa'], 'Buquê': ['1f490'], 'Guitarra': ['1f3b8', '1f3b8_220'], 'Relógio de mesa': ['1f570'],
  'Dado': ['1f3b2'], 'Violino': ['1f3bb'], 'Notebook': ['1f4bb'], 'Lápis': ['270f'], 'Tesoura': ['2702', '2702_220'], 'Mochila': ['1f392', '1f392_220'], 'Microscópio': ['1f52c'], 'Impressora': ['1f5a8'],
  'Lupa': ['1f50d'], 'Pasta': ['1f4c1', '1f4c1_170'], 'Maleta': ['1f4bc'], 'Régua': ['1f4cf'], 'Troféu': ['1f3c6'], 'Globo': ['1f310'],
  'Cacto': ['1f335'], 'Tulipa': ['1f337'], 'Girassol': ['1f33b'], 'Cogumelo': ['1f344', '1f344_220'], 'Cesta': ['1f9fa'], 'Joaninha': ['1f41e'], 'Borboleta': ['1f98b', '1f98b_200'], 'Luvas': ['1f9e4', '1f9e4_200'], 'Lanterna': ['1f3ee'], 'Rosa': ['1f339'],
  'Camiseta': ['1f455', '1f455_100', '1f455_250'], 'Vestido': ['1f457', '1f457_120', '1f457_200'], 'Calça': ['1f456'], 'Chapéu': ['1f452'], 'Boné': ['1f9e2', '1f9e2_160'], 'Coroa': ['1f451'], 'Salto alto': ['1f460', '1f460_290'],
  'Tênis': ['1f45f'], 'Bota': ['1f462', '1f462_40'], 'Bolsa': ['1f45c', '1f45c_300'], 'Anel': ['1f48d'], 'Cachecol': ['1f9e3', '1f9e3_130'], 'Casaco': ['1f9e5'], 'Óculos': ['1f453'],
  'Árvore': ['1f384'], 'Presente': ['1f381', '1f381_100', '1f381_220'], 'Estrela': ['2b50'], 'Boneco de neve': ['26c4'], 'Sino': ['1f514'], 'Biscoito': ['1f36a'], 'Bala': ['1f36c', '1f36c_130'], 'Floco de neve': ['2744'],
  'Trenó': ['1f6f7'], 'Laço': ['1f380', '1f380_130'], 'Pirulito': ['1f36d'],
  'Maçã': ['1f34e'], 'Banana': ['1f34c'], 'Melancia': ['1f349'], 'Morango': ['1f353'], 'Uva': ['1f347'], 'Pizza': ['1f355'], 'Hambúrguer': ['1f354'], 'Sanduíche': ['1f96a'], 'Cupcake': ['1f9c1', '1f9c1_120'],
  'Rosquinha': ['1f369'], 'Sorvete': ['1f366'], 'Suco': ['1f9c3', '1f9c3_290'], 'Refrigerante': ['1f964', '1f964_220'],
  'Concha': ['1f41a'], 'Guarda-sol': ['26f1'], 'Óculos de sol': ['1f576'], 'Biquíni': ['1f459', '1f459_200'], 'Bermuda': ['1fa73', '1fa73_250'], 'Caranguejo': ['1f980'], 'Coral': ['1fab8'], 'Boia': ['1f6df', '1f6df_210'],
  'Snorkel': ['1f93f'], 'Pipa': ['1fa81'], 'Bola': ['1f3d0'], 'Coco': ['1f965'], 'Drinque': ['1f379'], 'Chinelo': ['1fa74', '1fa74_130'],
};
const ROOMS = [
  ['Quarto', 'Gatinho,Ursinho,Despertador,Livro,Quadro,Novelo,Vela,Lâmpada,Meias,Fone,Videogame,Boneca,Planta'],
  ['Cozinha', 'Frigideira,Panela,Chaleira,Saleiro,Colher,Pote de mel,Faca,Café,Enlatado,Tomate,Queijo,Pão,Cenoura'],
  ['Banheiro', 'Sabonete,Escova de dente,Loção,Papel higiênico,Esponja,Barbeador,Espelho,Balde,Batom,Pente,Desentupidor,Pato'],
  ['Sala', 'Gatinho,Televisão,Rádio,Câmera,Telefone,Vaso,Buquê,Guitarra,Relógio de mesa,Dado,Violino,Vela,Quadro'],
  ['Escritório', 'Notebook,Lápis,Tesoura,Mochila,Microscópio,Impressora,Lupa,Pasta,Maleta,Régua,Troféu,Globo,Livro'],
  ['Varanda', 'Gatinho,Cacto,Tulipa,Girassol,Cogumelo,Cesta,Joaninha,Borboleta,Luvas,Lanterna,Rosa,Balde,Planta'],
  ['Closet', 'Camiseta,Vestido,Calça,Chapéu,Boné,Coroa,Salto alto,Tênis,Bota,Bolsa,Anel,Cachecol,Casaco,Óculos'],
  ['Natal', 'Gatinho,Árvore,Presente,Estrela,Boneco de neve,Sino,Biscoito,Bala,Floco de neve,Trenó,Laço,Pirulito,Meias'],
  ['Piquenique', 'Maçã,Banana,Melancia,Morango,Uva,Pizza,Hambúrguer,Sanduíche,Cupcake,Rosquinha,Sorvete,Suco,Refrigerante,Cesta'],
  ['Praia', 'Concha,Guarda-sol,Óculos de sol,Biquíni,Bermuda,Caranguejo,Coral,Boia,Snorkel,Pipa,Bola,Coco,Drinque,Chinelo'],
].map(([name, kinds]) => ({ name, kinds: kinds.split(',') }));
