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
  // capítulo 2: a casinha dos fundos e a estufa
  ['Quarto do gato', 'Gatinho,Novelo,Almofada,Manta,Caixa,Arranhador,Ratinho,Sachê,Ração,Tigela,Peixinho,Caminha,Bolinha,Varinha,Coleira,Escova de pelo,Atum,Caixa de areia'],
  ['Sótão', 'Baú,Máquina de costura,Gramofone,Globo de neve,Cartola,Lampião,Retrato,Máquina de escrever,Candelabro,Ampulheta,Cartas,Chave,Binóculo,Bússola,Cavalinho,Pião,Livro,Maleta'],
  ['Lavanderia', 'Cesto de roupa,Pregador,Ferro de passar,Amaciante,Sabão em pó,Vassoura,Pá de lixo,Borrifador,Avental,Lençol,Espanador,Meias,Camiseta,Calça,Toalha,Balde,Esponja,Cabide'],
  ['Ateliê', 'Tinta,Pincel,Tela,Paleta,Argila,Carretel,Botão,Giz de cera,Cola,Fita adesiva,Aquarela,Origami,Busto,Alfineteiro,Novelo,Tesoura,Lápis,Régua'],
  ['Estufa', 'Orquídea,Suculenta,Tulipa,Sementes,Adubo,Ancinho,Terrário,Planta carnívora,Bonsai,Abelha,Vasinho,Gnomo,Lagarta,Casa de passarinho,Regador,Borboleta,Cacto,Pá'],
  // capítulo 3: a cidade
  ['Cat café', 'Gatinho,Almofada,Cupcake,Rosquinha,Avental,Cappuccino,Croissant,Cardápio,Bule,Moedor,Torta,Macaron,Açucareiro,Bandeja,Bolacha de gato,Frappê,Lousa,Campainha'],
  ['Confeitaria', 'Batedeira,Bolo,Confeitos,Saco de confeitar,Forminha,Batedor,Chocolate,Farinha,Ovos,Manteiga,Pudim,Brigadeiro,Balança,Chantilly,Rolo,Luva térmica,Morango,Leite'],
  ['Floricultura', 'Lírio,Lavanda,Hortênsia,Papel de embrulho,Fita,Tesoura de poda,Etiqueta,Cartão,Arranjo,Caixa registradora,Coroa de flores,Beija-flor,Sacola,Rosa,Girassol,Tulipa,Borrifador,Vasinho'],
  ['Parque de diversões', 'Balão,Algodão-doce,Pipoca,Ingresso,Maçã do amor,Carrinho,Foguete,Máscara,Cata-vento,Argola,Alvo,Tambor,Cachorro-quente,Peixe dourado,Ursinho,Sorvete,Pirulito,Refrigerante'],
  ['Acampamento', 'Barraquinha,Marshmallow,Saco de dormir,Cantil,Mapa,Coruja,Vagalume,Pinha,Telescópio,Corda,Repelente,Caneca,Esquilo,Lenha,Mochila,Lanterna,Bússola,Binóculo'],
  // capítulo 4: a fazenda
  ['Celeiro', 'Vaquinha,Porquinho,Ovelha,Cachorrinho,Trator,Carriola,Feno,Ferradura,Sela,Latão de leite,Chocalho,Abóbora,Balde,Corda,Chapéu,Bota,Lampião,Maçã'],
  ['Galinheiro', 'Galinha,Galo,Pintinho,Ninho,Milho,Comedouro,Espantalho,Minhoca,Raposa,Peneira,Pena,Coelho,Ovos,Regador,Cesta,Pá,Sementes,Joaninha'],
  ['Feira', 'Laranja,Pera,Berinjela,Pimentão,Brócolis,Alface,Beterraba,Cebola,Abacate,Pastel,Caldo de cana,Plaquinha,Banana,Tomate,Cenoura,Melancia,Uva,Balança'],
  ['Cozinha caipira', 'Moringa,Pilão,Geleia,Pão de queijo,Coador,Goiabada,Linguiça,Panela de barro,Filtro de barro,Garrafa térmica,Alho,Ralador,Queijo,Pote de mel,Pano de prato,Tábua,Lenha,Leite'],
  ['Festa junina', 'Balão junino,Bandeirinha,Sanfona,Chapéu de palha,Pamonha,Canjica,Paçoca,Quentão,Bolo de milho,Pescaria,Zabumba,Correio elegante,Fogueirinha,Milho,Pipoca,Maçã do amor,Argola,Girassol'],
  // capítulo 5: o centro
  ['Pizzaria', 'Massa,Molho,Azeitona,Manjericão,Cortador de pizza,Caixa de pizza,Pá de forno,Azeite,Macarrão,Lasanha,Calzone,Chapéu de chef,Motinha,Pizza,Tomate,Queijo,Cogumelo,Refrigerante'],
  ['Livraria', 'Marcador,Coleção,Gibi,Livro pop-up,Tinteiro,Carimbo,Jornal,Quebra-cabeça,Bibliocanto,Calendário,Diário,Lápis de cor,Traça,Livro,Óculos,Café,Globo,Almofada'],
  ['Pet shop', 'Papagaio,Hamster,Tartaruga,Aquário,Osso,Casinha,Caixa de transporte,Xampu pet,Roupinha,Camaleão,Petiscos,Cordinha,Poodle,Gatinho,Cachorrinho,Coelho,Ração,Coleira'],
  ['Salão de beleza', 'Secador,Chapinha,Esmalte,Bobes,Xampu,Tiara,Sombra,Blush,Peruca,Laquê,Touca,Lixa,Pincel de blush,Batom,Pente,Tesoura,Toalha,Perfume'],
  ['Loja de brinquedos', 'Robô,Dinossauro,Trenzinho,Blocos,Ioiô,Aviãozinho,Barquinho,Patinete,Xilofone,Mola,Matrioska,Caixa surpresa,Unicórnio,Ursinho,Boneca,Bola,Pião,Cubo mágico'],
  // capítulo 6: a ilha
  ['Barco pirata', 'Luneta,Tapa-olho,Gancho,Moedas,Canhão,Bandeira pirata,Espada,Âncora,Timão,Mensagem na garrafa,Chapéu pirata,Caveira,Macaquinho,Papagaio,Mapa,Corda,Baú,Bússola'],
  ['Fundo do mar', 'Polvo,Baleia,Tubarão,Cavalo-marinho,Água-viva,Peixe-palhaço,Lagosta,Pérola,Tridente,Escafandro,Submarino,Sereia,Baiacu,Concha,Coral,Estrela-do-mar,Âncora,Mensagem na garrafa'],
  ['Sorveteria na praia', 'Picolé,Milk-shake,Sundae,Casquinha,Banana split,Calda,Granulado,Boleador,Pote de sorvete,Açaí,Raspadinha,Cereja,Gaivota,Sorvete,Morango,Coco,Óculos de sol,Abacaxi'],
  ['Farol', 'Farolzinho,Remo,Rede de pesca,Vara de pescar,Isca,Colete,Capa de chuva,Galocha,Quepe,Barco na garrafa,Bote,Pelicano,Foca,Lampião,Binóculo,Caneca,Boia,Luneta'],
  ['Vale dos dinossauros', 'Tiranossauro,Tricerátops,Pterodáctilo,Braquiossauro,Estegossauro,Ovo de dino,Fóssil,Pegada,Âmbar,Vulcão,Samambaia,Mamute,Picareta,Osso,Lupa,Pincel,Cogumelo,Planta carnívora'],
].map(([name, kinds]) => ({ name, kinds: kinds.split(',') }));
