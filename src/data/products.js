/* =========================================================
   PRODUCTS — edit names, prices & descriptions here
   cats: boxes | dryfruit | kunafa | shapes | gifts
   ========================================================= */
export const PRODUCTS = [
  /* ---- Signature boxes (from the menu) ---- */
  { id: 'classic7', name: 'Classic Box', sub: '7 Pieces · Mix Flavour', price: 200, cats: ['boxes'], tag: 'Bestseller',
    desc: 'Milk, dark, white, strawberry and mango bars topped with pista, cranberry and rose.',
    art: { type: 'bars', colors: ['milk', 'pink', 'dark', 'dark', 'mango', 'white', 'white'], tops: ['pista', 'cran', 'rose', 'almond'], lightTops: ['cran', 'pista', 'rose'] } },
  { id: 'slider10', name: 'Slider Box', sub: '10 Pieces · Mix Flavour', price: 250, cats: ['boxes'], tag: 'Popular',
    desc: 'Ten bite-size sliders in a giftable sleeve box. Perfect for sharing.',
    art: { type: 'bars', rows: 2, tray: 'blue', colors: ['dark', 'white', 'milk', 'pink', 'dark', 'white', 'dark', 'milk', 'white', 'dark'], tops: ['chip', 'almond'], lightTops: ['chip'] } },
  { id: 'darkdry7', name: 'Dark Chocolate Dry Fruit', sub: '7 Pieces', price: 190, cats: ['boxes', 'dryfruit'],
    desc: 'Rich dark chocolate packed with almonds, pistachios, cashews and cranberries.',
    art: { type: 'bars', colors: ['dark', 'dark', 'dark', 'dark', 'dark', 'dark', 'dark'], tops: ['almond', 'pista', 'cashew', 'cran'] } },
  { id: 'slider4', name: 'Slider Box', sub: '4 Pieces · Mix Flavour', price: 150, cats: ['boxes'],
    desc: 'Four chunky dry-fruit sliders. A small treat for yourself or a quick gift.',
    art: { type: 'bars', rows: 2, colors: ['dark', 'milk', 'milk', 'dark'], tops: ['almond', 'pista', 'cran', 'cashew'] } },
  { id: 'kunafa7', name: 'Kunafa Filling Box', sub: '7 Pieces · Dark Chocolate', price: 300, cats: ['boxes', 'kunafa'], tag: 'Trending',
    desc: 'Dubai-style bars filled with crispy toasted kunafa and creamy pistachio.',
    art: { type: 'bars', colors: ['dark', 'dark', 'dark', 'dark', 'dark', 'dark', 'dark'], tops: ['pista', 'almond', 'kunafa'], cut: 6 } },
  { id: 'kunafa10', name: 'Kunafa Filling Slider Box', sub: '10 Pieces · Dark Chocolate', price: 350, cats: ['boxes', 'kunafa'], tag: 'Premium',
    desc: 'Ten kunafa-pistachio sliders in a premium sleeve box. Our most-gifted box.',
    art: { type: 'bars', rows: 2, tray: 'blue', colors: ['dark', 'dark', 'dark', 'dark', 'dark', 'dark', 'dark', 'dark', 'dark', 'dark'], tops: ['pista', 'almond'], cut: 9 } },

  /* ---- Dry fruit bars ---- */
  { id: 'badam', name: 'Badaam Bar', sub: '100 g · Milk Chocolate', price: 120, cats: ['dryfruit'],
    desc: 'Creamy milk chocolate loaded with whole roasted almonds.',
    art: { type: 'slab', color: 'milk', tops: ['almond'], count: 30 } },
  { id: 'pista', name: 'Pista Bar', sub: '100 g · Dark Chocolate', price: 140, cats: ['dryfruit'], tag: 'Must try',
    desc: 'Dark chocolate with a generous crunch of green pistachios.',
    art: { type: 'slab', color: 'dark', tops: ['pista'], count: 40 } },
  { id: 'kaju', name: 'Kaju Bar', sub: '100 g · Milk Chocolate', price: 130, cats: ['dryfruit'],
    desc: 'Buttery cashews in smooth milk chocolate.',
    art: { type: 'slab', color: 'milk', tops: ['cashew'], count: 26 } },
  { id: 'fruitnut', name: 'Fruit & Nut Bar', sub: '100 g · Milk Chocolate', price: 150, cats: ['dryfruit'],
    desc: 'Almonds, cashews, raisins and cranberries in every bite.',
    art: { type: 'slab', color: 'milk', tops: ['almond', 'cashew', 'raisin', 'cran'], count: 40 } },
  { id: 'kesarpista', name: 'Kesar Pista Bar', sub: '100 g · White Chocolate', price: 160, cats: ['dryfruit'], tag: 'Festive',
    desc: 'White chocolate infused with saffron and topped with pistachio. Tastes like a festival.',
    art: { type: 'slab', color: 'white', tops: ['kesar', 'pista', 'kesar'], count: 50 } },
  { id: 'rosepista', name: 'Rose Pistachio Bar', sub: '100 g · Strawberry Chocolate', price: 150, cats: ['dryfruit'],
    desc: 'Pink chocolate with dried rose petals and pistachio.',
    art: { type: 'slab', color: 'pink', tops: ['rose', 'pista'], count: 44 } },
  { id: 'hazelnut', name: 'Roasted Hazelnut Bar', sub: '100 g · Milk Chocolate', price: 170, cats: ['dryfruit'],
    desc: 'Whole roasted hazelnuts in silky milk chocolate.',
    art: { type: 'slab', color: 'milk', tops: ['hazel'], count: 26 } },
  { id: 'coffee', name: 'Coffee Crunch Bar', sub: '100 g · Dark Chocolate', price: 130, cats: ['dryfruit'],
    desc: 'Dark chocolate with roasted coffee beans for a bold, bittersweet bite.',
    art: { type: 'slab', color: 'dark', tops: ['coffee'], count: 34 } },
  { id: 'biscoff', name: 'Biscoff Caramel Bar', sub: '100 g · Caramel Chocolate', price: 160, cats: ['dryfruit'], tag: 'New',
    desc: 'Caramelised chocolate with crushed Lotus Biscoff cookies.',
    art: { type: 'slab', color: 'caramel', tops: ['cookie'], count: 30 } },
  { id: 'oreo', name: 'Cookies & Cream Bar', sub: '100 g · White Chocolate', price: 120, cats: ['dryfruit'],
    desc: 'White chocolate with crunchy chocolate-cookie pieces. A favourite with kids.',
    art: { type: 'slab', color: 'white', tops: ['oreo'], count: 34 } },
  { id: 'mangobar', name: 'Alphonso Mango Bar', sub: '100 g · Mango Chocolate', price: 130, cats: ['dryfruit'],
    desc: 'Summer in a bar: mango chocolate with chewy dried mango bits.',
    art: { type: 'slab', color: 'mango', tops: ['mango'], count: 30 } },
  { id: 'orangebar', name: 'Orange Zest Bar', sub: '100 g · Dark Chocolate', price: 130, cats: ['dryfruit'],
    desc: 'Dark chocolate with candied orange peel.',
    art: { type: 'slab', color: 'dark', tops: ['orange'], count: 34 } },

  /* ---- Shapes & fun ---- */
  { id: 'hearts9', name: 'Heart Box', sub: '9 Hearts · Assorted', price: 280, cats: ['shapes', 'gifts'], tag: 'Love',
    desc: 'Nine heart-shaped chocolates with rose petals and gold flakes.',
    art: { type: 'hearts', n: 9, colors: ['ruby', 'dark', 'pink', 'milk', 'white', 'dark', 'pink', 'ruby', 'milk'], tops: ['rose', 'gold'] } },
  { id: 'letters', name: 'Name Alphabet Chocolates', sub: 'Per letter · any name', price: 35, cats: ['shapes', 'gifts'], tag: 'Custom',
    desc: 'Spell any name or message in chocolate letters. Write the name in the checkout note.',
    art: { type: 'letters', text: 'LOVE', colors: ['dark', 'pink', 'milk', 'white'] } },
  { id: 'lolli6', name: 'Chocolate Lollipops', sub: '6 Pieces', price: 180, cats: ['shapes'],
    desc: 'Fun lollipops with sprinkles. Great as party return gifts.',
    art: { type: 'lolli', n: 6, colors: ['dark', 'pink', 'white', 'milk', 'mango', 'dark'], tops: ['sprinkle'] } },
  { id: 'rocher8', name: 'Hazelnut Rocher Balls', sub: '8 Pieces', price: 320, cats: ['shapes', 'gifts'], tag: 'Premium',
    desc: 'Crunchy hazelnut balls with a praline centre, each in its own gold cup.',
    art: { type: 'balls', n: 8, style: 'rocher', colors: ['milk', 'caramel'] } },
  { id: 'truffle9', name: 'Assorted Truffles', sub: '8 Pieces', price: 350, cats: ['shapes', 'gifts'],
    desc: 'Silky ganache truffles: classic, coffee, rose, orange and salted caramel.',
    art: { type: 'balls', n: 8, style: 'truffle', colors: ['dark', 'white', 'milk', 'pink', 'caramel', 'dark', 'ruby', 'milk'], tops: ['gold'] } },
  { id: 'bombs3', name: 'Hot Cocoa Bombs', sub: '3 Pieces', price: 299, cats: ['shapes'], tag: 'Fun',
    desc: 'Drop one into hot milk and watch it burst into marshmallow hot chocolate.',
    art: { type: 'balls', n: 3, style: 'bomb', noTray: true, colors: ['dark', 'pink', 'white'], tops: ['sprinkle'] } },
  { id: 'emoji', name: 'Smiley & Emoji Chocolates', sub: '6 Pieces', price: 220, cats: ['shapes'],
    desc: 'Cute smiley chocolates that kids (and adults) love.',
    art: { type: 'balls', n: 6, style: 'emoji', colors: ['mango', 'pink', 'milk', 'white', 'dark', 'mango'] } },
  { id: 'photo', name: 'Photo Print Chocolate', sub: 'Your photo on chocolate', price: 250, cats: ['shapes', 'gifts'], tag: 'Custom',
    desc: 'Send us your photo on WhatsApp and we print it on a chocolate slab with edible ink.',
    art: { type: 'photo' } },

  /* ---- Gifts & hampers ---- */
  { id: 'bouquet', name: 'Chocolate Bouquet', sub: '10 Chocolates · Wrapped', price: 899, cats: ['gifts'], tag: 'Gift',
    desc: 'A bouquet of foil-wrapped and dry-fruit chocolates. Better than flowers.',
    art: { type: 'bouquet' } },
  { id: 'hamper', name: 'Royal Festive Hamper', sub: 'Bars · Truffles · Rochers', price: 1499, cats: ['gifts'], tag: 'Luxury',
    desc: 'Our biggest gift box, for Diwali, Rakhi, Eid or anyone you want to spoil.',
    art: { type: 'hamper', label: 'Happy Diwali' } },
  { id: 'bday', name: 'Birthday Surprise Box', sub: 'Assorted + name letters', price: 699, cats: ['gifts'],
    desc: 'Assorted chocolates plus the birthday person\'s name in chocolate letters.',
    art: { type: 'hamper', boxColor: '#e9a3b4', ribbon: '#fff6e8', label: 'Happy B\'day' } },
  { id: 'jar', name: 'Assorted Chocolate Jar', sub: '250 g', price: 450, cats: ['gifts'],
    desc: 'A glass jar full of foil-wrapped assorted chocolates.',
    art: { type: 'jar' } },
  { id: 'favour', name: 'Wedding Favour Box', sub: 'Per box · min 25', price: 60, cats: ['gifts'], tag: 'Bulk',
    desc: 'Mini 2-piece favour boxes printed with your names. See Bulk Orders for special pricing.',
    art: { type: 'hearts', n: 4, tray: 'blue', colors: ['ruby', 'gold', 'gold', 'ruby'], tops: ['gold'] } }
];

export const OCCASIONS = [
  { name: 'Diwali', line: 'Dry fruit hampers that glow', art: { type: 'hamper', label: 'Happy Diwali' }, link: 'gifts' },
  { name: 'Rakhi', line: 'Sweeter than mithai', art: { type: 'bars', colors: ['dark', 'pink', 'white', 'mango', 'milk'], tops: ['pista', 'kesar', 'rose'] }, link: 'boxes' },
  { name: 'Birthdays', line: 'Names spelled in chocolate', art: { type: 'letters', text: 'HBD', colors: ['pink', 'dark', 'mango'], tops: ['sprinkle'] }, link: 'shapes' },
  { name: 'Weddings', line: 'Favours & return gifts', art: { type: 'hearts', n: 4, colors: ['ruby', 'gold'], tops: ['gold'] }, link: 'bulk' },
  { name: 'Valentine\'s', line: 'Hearts, roses, love notes', art: { type: 'hearts', n: 6, colors: ['ruby', 'pink', 'dark'], tops: ['rose'] }, link: 'shapes' },
  { name: 'Eid', line: 'Kunafa & pistachio delights', art: { type: 'bars', colors: ['dark', 'dark', 'dark', 'dark', 'dark'], tops: ['pista', 'kunafa'], cut: 4 }, link: 'kunafa' },
  { name: 'Corporate', line: 'Logo-branded gift boxes', art: { type: 'bars', rows: 2, tray: 'blue', colors: ['dark', 'milk', 'white', 'dark', 'milk', 'white'], tops: ['almond', 'chip'] }, link: 'bulk' },
  { name: 'Just Because', line: 'No reason needed', art: { type: 'bouquet' }, link: 'gifts' }
];

/* ⚠️ Placeholder reviews: replace them with real customer reviews before going live. */
export const REVIEWS = [
  { n: 'Priya S.', t: 'The Kunafa box disappeared in 10 minutes at our house. Everyone wanted the number!' },
  { n: 'Rahul M.', t: 'Ordered 60 Diwali boxes for my office. Beautifully packed and on time.' },
  { n: 'Ananya K.', t: 'The name chocolates for my daughter\'s birthday were the cutest thing ever.' },
  { n: 'Farhan A.', t: 'Better than the expensive branded ones. The pista bar is unreal.' },
  { n: 'Sneha R.', t: 'Gifted the bouquet to my mom and she cried happy tears. 10/10.' },
  { n: 'Vikram T.', t: 'Fresh, not too sweet, and you can actually taste the dry fruits.' },
  { n: 'Meera J.', t: 'Wedding favour boxes with our names. Guests are still talking about them!' },
  { n: 'Arjun P.', t: 'The hot cocoa bombs are pure magic for kids. Ordering again.' }
];

export const FAQS = [
  { q: 'How do I place an order?', a: 'Add chocolates to your box, tap Checkout and fill in your details. The order is sent to us on WhatsApp, and we confirm the total, delivery charges and time with you there.' },
  { q: 'How fresh are the chocolates?', a: 'Every order is made fresh after you place it, in small batches at home. Please order 1–2 days in advance, or 3–5 days for custom and bulk orders.' },
  { q: 'Do you make customised chocolates?', a: 'Yes. Names, messages, photo prints, custom shapes, logo chocolates and themed boxes. Use the "Craft your own" builder or message us on WhatsApp.' },
  { q: 'Do you take bulk orders?', a: 'Yes. For weddings, corporate gifting, festivals and return gifts, fill in the Bulk Orders form or contact us on WhatsApp, phone or email for special pricing.' },
  { q: 'How should I store them?', a: 'Keep them in a cool, dry place away from sunlight. In hot weather, refrigerate them and let them sit for 5 minutes before eating. Best eaten within 15–20 days.' },
  { q: 'What payment methods do you accept?', a: 'UPI (GPay, PhonePe, Paytm) and Cash on Delivery for local orders.' }
];
