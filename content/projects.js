// One entry per project. To add one, copy a whole { ... } block, paste it, and change the text.
//
//   slug      short-name-for-the-url (lowercase, dashes, unique)
//   featured  true puts it on the home page
//   body      the full write-up, in Markdown, between the backticks
//   image     optional: the picture on the project's card, e.g. image: 'images/photo.png'.
//             Left out, the card uses the first picture in the body.
//
// Markdown you can use in a body: # Heading, **bold**, *italic*, `code`, [link](https://...),
// ![image](images/photo.png), - bullet lists (indent two spaces for a sub-list), 1. numbered lists, > quotes,
// ``` code blocks and | tables |. A picture on a line by itself gets a frame and a caption.
//
// Three characters need a backslash in front of them inside a body, or the page will not load:
//   a backtick is written \`     a dollar-brace is written \${     a backslash is written \\
//
// The order here is the order on the site.
const PROJECTS = [
  {
    slug: 'material-math',
    title: 'Material Math',
    year: '2026',
    role: 'JavaScript, Node.js',
    summary: 'Twelve calculators that work out how much concrete, gravel, mulch, paint, tile and more a project needs. Try it in your browser.',
    tags: ['JavaScript', 'Node.js', 'Web'],
    featured: true,
    links: [{ label: 'Try it live', url: '/material-math/' }],
    body: `
# What it is

A website of 12 building-material calculators: concrete, gravel, mulch, topsoil, sand, asphalt, sod, pavers, paint, drywall, tile and flooring. Type in your measurements and the answer updates as you type, with the working shown underneath so you can check it.

[Open Material Math](/material-math/)

# How it works

- A small Node.js script generates the whole site: 243 pages, one per calculator plus one for each common project size, such as "How much concrete do I need for a 10x10 slab?".
- Every formula lives in one file that both the build script and the browser read, so the numbers on the page always match the live calculator.
- There is no server, database or framework. The result is plain HTML, CSS and JavaScript, so it loads fast and costs nothing to host.

# Things I paid attention to

- **Honest numbers.** Each answer shows its steps, and the steps reproduce the answer exactly.
- **Waste allowance.** Results show the exact amount and the amount to order with extra for cuts and spillage.
- **Security.** Pages can only load scripts and styles from the site itself, and nothing you type leaves your browser.
- **Accessibility.** It works with a keyboard and screen reader, on a phone, and in dark mode.
`,
  },
  {
    slug: 'color-trap',
    title: 'Color Trap',
    year: '2020',
    role: 'Java, JavaFX',
    summary: 'A timed game where you pick the word that matches the color the trap word is shown in.',
    tags: ['Java', 'JavaFX', 'Game'],
    featured: true,
    links: [{ label: 'Source code', url: 'https://github.com/jeffbyte/Color-Trap' }],
    body: `
![Color Trap game window](images/color-trap.png)

# What it is

A color name appears on screen, drawn in a different color from the one it spells. You have to click the word that names the color you *see*, not the word you read, before the 15-second timer runs out.

# How it works

- Built in Java with JavaFX.
- Each round picks a new trap word and shuffles the list of choices and their colors.
- A right answer adds a point and shows a check mark; a wrong one shows a cross.
- When the timer ends, the game shows your score and a button to play again.
`,
  },
  {
    slug: 'calculator',
    title: 'Calculator',
    year: '2020',
    role: 'Java, JavaFX',
    summary: 'A desktop calculator with powers, roots, factorial and a choice of color themes.',
    tags: ['Java', 'JavaFX'],
    featured: true,
    links: [{ label: 'Source code', url: 'https://github.com/jeffbyte/Calculator' }],
    body: `
![Calculator window](images/calculator.png)

# What it is

A desktop calculator built in Java with JavaFX.

# What it does

- Add, subtract, multiply, divide and remainder
- Square, cube and raise to any power
- Square root and cube root
- Factorial
- Shows the full calculation next to the answer
- Pick the window color from six options
`,
  },
];
