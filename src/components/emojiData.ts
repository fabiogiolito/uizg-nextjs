/** A curated set of common emojis by category, each with search words.
    ponytail: ~250 emojis, not the full Unicode set; pass `categories` to EmojiPicker for a complete list (e.g. from emojibase-data). */
export type EmojiCategory = { name: string; emojis: [emoji: string, words: string][] };

const parse = (s: string): [string, string][] => s.trim().split("\n").map((l) => { const [e, ...w] = l.trim().split(" "); return [e, w.join(" ")]; });

export const emojiCategories: EmojiCategory[] = [
  { name: "Smileys", emojis: parse(`
😀 grinning smile happy
😃 smiley happy joy
😄 smile happy laugh
😁 grin beaming
😆 laughing satisfied
😅 sweat smile relief
🤣 rofl rolling laughing
😂 joy tears laughing
🙂 slight smile
🙃 upside down silly
😉 wink
😊 blush smiling eyes
😇 innocent halo angel
🥰 love hearts adore
😍 heart eyes love
🤩 star struck excited
😘 kiss blow
😋 yum tasty delicious
😛 tongue playful
😜 wink tongue crazy
🤪 zany goofy wild
🤗 hug hugging
🤭 hand over mouth oops
🤫 shush quiet secret
🤔 thinking hmm
🤐 zipper mouth silent
😐 neutral meh
😑 expressionless blank
😶 no mouth speechless
😏 smirk sly
😒 unamused annoyed
🙄 eye roll
😬 grimace awkward
😌 relieved calm
😔 pensive sad
😪 sleepy tired
😴 sleeping zzz
😷 mask sick
🤒 thermometer ill fever
🤢 nauseated sick
🤯 mind blown exploding
🥳 party celebrate
😎 cool sunglasses
🤓 nerd geek
🧐 monocle curious
😕 confused
😟 worried
🙁 frown sad
😮 open mouth surprised wow
😲 astonished shocked
😳 flushed embarrassed
🥺 pleading puppy eyes
😢 cry sad tear
😭 sob crying
😱 scream fear
😤 triumph huff
😡 angry rage mad
🤬 cursing swearing
😈 devil smiling
💀 skull dead
💩 poop
🤡 clown
👻 ghost boo
👽 alien
🤖 robot bot
`) },
  { name: "People", emojis: parse(`
👋 wave hello bye
🤚 raised back of hand
✋ raised hand stop high five
🖖 vulcan
👌 ok perfect
🤌 pinched fingers italian
✌️ victory peace
🤞 crossed fingers luck
🤟 love you
🤘 rock on horns
🤙 call me shaka
👈 point left
👉 point right
👆 point up
👇 point down
☝️ index up
👍 thumbs up yes like +1
👎 thumbs down no dislike -1
✊ fist raised
👊 punch fist bump
👏 clap applause
🙌 raised hands hooray
👐 open hands
🤲 palms up
🤝 handshake deal
🙏 pray please thanks
✍️ writing
💪 muscle strong flex
🧠 brain smart
👀 eyes look see
👁️ eye
👄 mouth lips
🫶 heart hands
🙋 raising hand question
🤷 shrug dunno
🤦 facepalm
🙇 bow
💁 tipping hand
🧑‍💻 technologist developer coder
🧑‍🎨 artist designer
🧑‍🚀 astronaut
🥷 ninja
🧙 mage wizard
`) },
  { name: "Hearts", emojis: parse(`
❤️ red heart love
🧡 orange heart
💛 yellow heart
💚 green heart
💙 blue heart
💜 purple heart
🖤 black heart
🤍 white heart
🤎 brown heart
💔 broken heart
❤️‍🔥 heart on fire
💕 two hearts
💞 revolving hearts
💖 sparkling heart
💗 growing heart
💘 cupid arrow
💝 heart gift ribbon
💯 hundred 100 perfect
💥 boom collision
💫 dizzy
💬 speech bubble
💭 thought bubble
💤 zzz sleep
`) },
  { name: "Nature", emojis: parse(`
🐶 dog puppy
🐱 cat kitten
🐭 mouse
🐰 rabbit bunny
🦊 fox
🐻 bear
🐼 panda
🐨 koala
🐯 tiger
🦁 lion
🐮 cow
🐷 pig
🐸 frog
🐵 monkey
🐔 chicken
🐧 penguin
🐦 bird
🦄 unicorn
🐝 bee
🦋 butterfly
🐢 turtle
🐍 snake
🐙 octopus
🐬 dolphin
🐳 whale
🌵 cactus
🌲 evergreen tree
🌳 tree
🌴 palm tree
🌱 seedling grow
🍀 four leaf clover luck
🍁 maple leaf autumn
🌸 cherry blossom flower
🌹 rose
🌻 sunflower
🌞 sun face
🌙 moon crescent night
⭐ star
🌟 glowing star
✨ sparkles magic
⚡ zap lightning
🔥 fire hot lit
🌈 rainbow
☀️ sun sunny
⛅ cloud sun
🌧️ rain
❄️ snowflake cold
🌊 wave ocean
`) },
  { name: "Food", emojis: parse(`
🍎 apple red
🍊 orange tangerine
🍋 lemon
🍌 banana
🍉 watermelon
🍇 grapes
🍓 strawberry
🍒 cherries
🍑 peach
🥭 mango
🍍 pineapple
🥑 avocado
🥕 carrot
🌽 corn
🌶️ hot pepper spicy
🥐 croissant
🍞 bread
🧀 cheese
🍳 cooking egg
🥞 pancakes
🥓 bacon
🍔 burger hamburger
🍟 fries
🍕 pizza
🌭 hot dog
🌮 taco
🌯 burrito
🍣 sushi
🍜 ramen noodles
🍿 popcorn
🍩 donut
🍪 cookie
🎂 birthday cake
🍰 cake slice
🧁 cupcake
🍫 chocolate
🍬 candy
☕ coffee hot
🍵 tea
🧋 bubble tea boba
🍺 beer
🍻 cheers beers
🥂 champagne toast
🍷 wine
🍸 cocktail
`) },
  { name: "Activities", emojis: parse(`
⚽ soccer football
🏀 basketball
🏈 american football
⚾ baseball
🎾 tennis
🏐 volleyball
🏓 ping pong
🏆 trophy win
🥇 gold medal first
🥈 silver medal second
🥉 bronze medal third
🏅 medal
🎯 target bullseye
🎮 video game controller
🎲 dice game
🧩 puzzle piece
🎨 art palette paint
🎭 theater masks
🎬 clapper film movie
🎤 microphone sing
🎧 headphones music
🎸 guitar
🎹 piano keyboard
🎉 tada party celebrate
🎊 confetti
🎈 balloon
🎁 gift present
🏃 running
🚴 cycling bike
🏊 swimming
🧘 yoga meditate
`) },
  { name: "Travel", emojis: parse(`
🚗 car
🚕 taxi
🚌 bus
🚲 bicycle
🛴 scooter
🚂 train locomotive
✈️ airplane flight
🚀 rocket launch ship
🛸 ufo
🚁 helicopter
⛵ sailboat
🚢 ship
⚓ anchor
🗺️ map
🧭 compass
🏔️ mountain snow
🏕️ camping
🏖️ beach
🏝️ island
🏠 house home
🏢 office building
🏰 castle
🗼 tower
🗽 statue of liberty
🌍 globe earth world
🌃 night city
🎡 ferris wheel
`) },
  { name: "Objects", emojis: parse(`
⌚ watch
📱 phone mobile
💻 laptop computer
⌨️ keyboard
🖥️ desktop computer
🖨️ printer
🖱️ mouse computer
💾 floppy save
📷 camera photo
🎥 movie camera video
📺 tv television
🔋 battery
🔌 plug
💡 light bulb idea
🔦 flashlight
🕯️ candle
💰 money bag
💵 dollar cash
💳 credit card
💎 gem diamond
🔧 wrench tool
🔨 hammer
🛠️ tools
⚙️ gear settings
🔒 lock locked
🔓 unlocked
🔑 key
📦 package box
📫 mailbox
✉️ envelope mail
📝 memo note write
📌 pin pushpin
📎 paperclip attach
✂️ scissors cut
📅 calendar date
📈 chart up growth
📉 chart down
📊 bar chart
📚 books
📖 open book read
🔍 search magnifying glass
🔔 bell notification
📣 megaphone announce
🗑️ trash wastebasket
⏰ alarm clock
⏳ hourglass time
`) },
  { name: "Symbols", emojis: parse(`
✅ check done yes
☑️ check box
✔️ check mark
❌ cross no wrong
❎ cross button
➕ plus add
➖ minus
❓ question
❗ exclamation important
⚠️ warning caution
🚫 prohibited no
⛔ no entry
🔴 red circle
🟠 orange circle
🟡 yellow circle
🟢 green circle
🔵 blue circle
🟣 purple circle
⚫ black circle
⚪ white circle
🔺 red triangle up
🔻 red triangle down
♻️ recycle
🆕 new
🆗 ok button
🆒 cool button
🆓 free
🔝 top
🔜 soon
➡️ right arrow
⬅️ left arrow
⬆️ up arrow
⬇️ down arrow
🔄 repeat arrows refresh
🔁 repeat loop
▶️ play
⏸️ pause
⏹️ stop
🎵 music note
💲 dollar sign
©️ copyright
™️ trademark
`) },
];
