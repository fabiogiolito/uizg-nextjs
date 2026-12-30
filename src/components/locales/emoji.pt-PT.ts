import type { EmojiCategory } from "../emojiData";

// The parser is repeated from emojiData, so this file doesn't pull the English set into the bundle.
const parse = (s: string): [string, string][] => s.trim().split("\n").map((l) => { const [e, ...w] = l.trim().split(" "); return [e, w.join(" ")]; });

/** The emojis of emojiData.ts, in the same order, with European Portuguese search words; the first three name each one. */
export const emojiCategories: EmojiCategory[] = [
  { name: "Caras", emojis: parse(`
😀 sorriso feliz contente
😃 sorridente feliz alegria
😄 sorriso feliz riso
😁 sorriso radiante
😆 riso satisfeito
😅 suor sorriso alívio
🤣 rebolar a rir
😂 alegria lágrimas riso
🙂 sorriso ligeiro
🙃 invertido pernas para o ar
😉 piscar o olho
😊 corado sorriso olhos
😇 inocente auréola anjo
🥰 amor corações adorar
😍 olhos coração amor
🤩 deslumbrado estrelas entusiasmado
😘 beijo soprar
😋 delicioso saboroso
😛 língua brincalhão
😜 piscar língua maluco
🤪 doido pateta
🤗 abraço abraçar
🤭 mão na boca ups
🤫 silêncio segredo calado
🤔 pensar hmm
🤐 boca fechada silêncio
😐 neutro indiferente
😑 inexpressivo vazio
😶 sem boca palavras
😏 sorriso malicioso
😒 aborrecido chateado
🙄 revirar os olhos
😬 careta embaraçoso
😌 aliviado calmo
😔 pensativo triste
😪 sonolento cansado
😴 a dormir sono
😷 máscara doente
🤒 termómetro doente febre
🤢 enjoado doente
🤯 cabeça a explodir
🥳 festa celebrar
😎 óculos de sol fixe
🤓 marrão nerd
🧐 monóculo curioso
😕 confuso
😟 preocupado
🙁 triste
😮 boca aberta surpreendido uau
😲 espantado chocado
😳 corado envergonhado
🥺 suplicar olhos ternos
😢 chorar triste lágrima
😭 choro soluçar
😱 grito medo
😤 triunfo bufar
😡 zangado raiva furioso
🤬 praguejar palavrões
😈 diabo sorridente
💀 caveira morto
💩 cocó
🤡 palhaço
👻 fantasma
👽 extraterrestre
🤖 robô
`) },
  { name: "Pessoas", emojis: parse(`
👋 acenar olá adeus
🤚 costas da mão
✋ mão levantada parar
🖖 vulcano
👌 ok perfeito
🤌 dedos juntos italiano
✌️ vitória paz
🤞 dedos cruzados sorte
🤟 adoro-te
🤘 rock cornos
🤙 liga-me
👈 apontar esquerda
👉 apontar direita
👆 apontar cima
👇 apontar baixo
☝️ indicador cima
👍 polegar para cima sim gosto +1
👎 polegar para baixo não -1
✊ punho erguido
👊 murro punho
👏 aplauso palmas
🙌 mãos no ar viva
👐 mãos abertas
🤲 palmas para cima
🤝 aperto de mão acordo
🙏 rezar por favor obrigado
✍️ escrever
💪 músculo forte força
🧠 cérebro inteligente
👀 olhos olhar ver
👁️ olho
👄 boca lábios
🫶 mãos em coração
🙋 mão levantada pergunta
🤷 encolher os ombros não sei
🤦 mão na cara
🙇 vénia
💁 informação ajuda
🧑‍💻 programador informática
🧑‍🎨 artista designer
🧑‍🚀 astronauta
🥷 ninja
🧙 mago feiticeiro
`) },
  { name: "Corações", emojis: parse(`
❤️ coração vermelho amor
🧡 coração laranja
💛 coração amarelo
💚 coração verde
💙 coração azul
💜 coração roxo
🖤 coração preto
🤍 coração branco
🤎 coração castanho
💔 coração partido
❤️‍🔥 coração em chamas
💕 dois corações
💞 corações a girar
💖 coração brilhante
💗 coração a crescer
💘 cupido seta
💝 coração presente fita
💯 cem 100 perfeito
💥 explosão colisão
💫 tonto
💬 balão de fala
💭 balão de pensamento
💤 zzz sono
`) },
  { name: "Natureza", emojis: parse(`
🐶 cão cachorro
🐱 gato gatinho
🐭 rato
🐰 coelho
🦊 raposa
🐻 urso
🐼 panda
🐨 coala
🐯 tigre
🦁 leão
🐮 vaca
🐷 porco
🐸 rã sapo
🐵 macaco
🐔 galinha
🐧 pinguim
🐦 pássaro
🦄 unicórnio
🐝 abelha
🦋 borboleta
🐢 tartaruga
🐍 cobra
🐙 polvo
🐬 golfinho
🐳 baleia
🌵 cato
🌲 pinheiro
🌳 árvore
🌴 palmeira
🌱 rebento crescer
🍀 trevo quatro folhas sorte
🍁 folha outono
🌸 flor de cerejeira
🌹 rosa
🌻 girassol
🌞 sol com cara
🌙 lua crescente noite
⭐ estrela
🌟 estrela brilhante
✨ brilhos magia
⚡ raio relâmpago
🔥 fogo quente
🌈 arco-íris
☀️ sol
⛅ nuvem sol
🌧️ chuva
❄️ floco de neve frio
🌊 onda mar
`) },
  { name: "Comida", emojis: parse(`
🍎 maçã vermelha
🍊 laranja tangerina
🍋 limão
🍌 banana
🍉 melancia
🍇 uvas
🍓 morango
🍒 cerejas
🍑 pêssego
🥭 manga
🍍 ananás
🥑 abacate
🥕 cenoura
🌽 milho
🌶️ malagueta picante
🥐 croissant
🍞 pão
🧀 queijo
🍳 ovo estrelado cozinhar
🥞 panquecas
🥓 toucinho
🍔 hambúrguer
🍟 batatas fritas
🍕 piza
🌭 cachorro-quente
🌮 taco
🌯 burrito
🍣 sushi
🍜 ramen massa
🍿 pipocas
🍩 dónute
🍪 bolacha
🎂 bolo de aniversário
🍰 fatia de bolo
🧁 queque
🍫 chocolate
🍬 rebuçado
☕ café quente
🍵 chá
🧋 chá com bolhas
🍺 cerveja
🍻 brinde cervejas
🥂 champanhe brinde
🍷 vinho
🍸 cocktail
`) },
  { name: "Atividades", emojis: parse(`
⚽ futebol bola
🏀 basquetebol
🏈 futebol americano
⚾ basebol
🎾 ténis
🏐 voleibol
🏓 ténis de mesa
🏆 troféu vitória
🥇 medalha de ouro primeiro
🥈 medalha de prata segundo
🥉 medalha de bronze terceiro
🏅 medalha
🎯 alvo em cheio
🎮 comando de jogos
🎲 dado jogo
🧩 peça de puzzle
🎨 arte paleta pintura
🎭 máscaras de teatro
🎬 claquete filme cinema
🎤 microfone cantar
🎧 auscultadores música
🎸 guitarra
🎹 piano teclado
🎉 festa celebrar
🎊 confetes
🎈 balão
🎁 presente prenda
🏃 correr corrida
🚴 ciclismo bicicleta
🏊 natação nadar
🧘 ioga meditar
`) },
  { name: "Viagens", emojis: parse(`
🚗 carro automóvel
🚕 táxi
🚌 autocarro
🚲 bicicleta
🛴 trotineta
🚂 comboio locomotiva
✈️ avião voo
🚀 foguetão lançamento
🛸 óvni
🚁 helicóptero
⛵ veleiro
🚢 navio
⚓ âncora
🗺️ mapa
🧭 bússola
🏔️ montanha neve
🏕️ campismo
🏖️ praia
🏝️ ilha
🏠 casa
🏢 escritório edifício
🏰 castelo
🗼 torre
🗽 estátua da liberdade
🌍 globo terra mundo
🌃 noite cidade
🎡 roda gigante
`) },
  { name: "Objetos", emojis: parse(`
⌚ relógio
📱 telemóvel
💻 portátil computador
⌨️ teclado
🖥️ computador de secretária
🖨️ impressora
🖱️ rato computador
💾 disquete guardar
📷 câmara fotografia
🎥 câmara de filmar vídeo
📺 televisão
🔋 bateria
🔌 ficha
💡 lâmpada ideia
🔦 lanterna
🕯️ vela
💰 saco de dinheiro
💵 dólar notas dinheiro
💳 cartão de crédito
💎 pedra preciosa diamante
🔧 chave inglesa ferramenta
🔨 martelo
🛠️ ferramentas
⚙️ engrenagem definições
🔒 cadeado fechado
🔓 cadeado aberto
🔑 chave
📦 pacote caixa encomenda
📫 caixa de correio
✉️ envelope correio
📝 nota escrever
📌 pionés
📎 clipe anexar
✂️ tesoura cortar
📅 calendário data
📈 gráfico a subir crescimento
📉 gráfico a descer
📊 gráfico de barras
📚 livros
📖 livro aberto ler
🔍 lupa pesquisar
🔔 sino notificação
📣 megafone anunciar
🗑️ lixo caixote
⏰ despertador
⏳ ampulheta tempo
`) },
  { name: "Símbolos", emojis: parse(`
✅ visto concluído sim
☑️ caixa com visto
✔️ sinal de visto
❌ cruz não errado
❎ botão com cruz
➕ mais adicionar
➖ menos
❓ pergunta interrogação
❗ exclamação importante
⚠️ aviso cuidado
🚫 proibido não
⛔ entrada proibida
🔴 círculo vermelho
🟠 círculo laranja
🟡 círculo amarelo
🟢 círculo verde
🔵 círculo azul
🟣 círculo roxo
⚫ círculo preto
⚪ círculo branco
🔺 triângulo vermelho cima
🔻 triângulo vermelho baixo
♻️ reciclar
🆕 novo
🆗 botão ok
🆒 botão fixe
🆓 grátis
🔝 topo
🔜 em breve
➡️ seta direita
⬅️ seta esquerda
⬆️ seta cima
⬇️ seta baixo
🔄 repetir setas atualizar
🔁 repetir ciclo
▶️ reproduzir
⏸️ pausa
⏹️ parar
🎵 nota musical música
💲 cifrão dólar
©️ direitos de autor
™️ marca registada
`) },
];
