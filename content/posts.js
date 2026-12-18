// Blog posts and reviews. Newest show first automatically (sorted by date).
// The Blog link in the menu appears by itself once there is at least one post.
//
// To add a post, copy a whole { ... } block below, paste it under the [ line, and change the text.
//
//   slug    short-name-for-the-url (lowercase, dashes, unique)
//   date    must be YYYY-MM-DD
//   rating  optional, 0 to 5 (halves are fine, like 3.5). A post with a rating is a REVIEW:
//           it shows stars and is also listed on the Reviews page, whose menu link appears
//           by itself once there is at least one review. Leave rating out for a normal post.
//
// Markdown you can use in a body: # Heading, **bold**, *italic*, `code`, [link](https://...),
// ![image](images/photo.png), - bullet lists (indent two spaces for a sub-list), 1. numbered lists, > quotes,
// ``` code blocks and | tables |. A picture on a line by itself gets a frame and a caption.
//
// Three characters need a backslash in front of them inside a body, or the page will not load:
//   a backtick is written \`     a dollar-brace is written \${     a backslash is written \\
//
// Example review (remove the // from each line to use it):
//
//   {
//     slug: 'review-of-something',
//     title: 'Review: Something',
//     date: '2026-12-31',
//     rating: 4,
//     summary: 'One sentence verdict that shows in the list.',
//     tags: ['Review'],
//     body: `
// # The short version
//
// What it is and whether it is worth it.
//
// | Good | Bad |
// | --- | --- |
// | A thing I liked | A thing I did not |
// `,
//   },
const POSTS = [
  {
    slug: 'what-this-site-is-for',
    title: 'What this site is for',
    date: '2026-12-16',
    summary: 'Projects, a blog, reviews, and whatever else I feel like putting here.',
    tags: ['Site news'],
    body: `
This site started as a place to show my projects. It is going to be more than that.

# What to expect

- **Projects**: things I have built, with how they work and links to the code.
- **Reviews**: my take on things I have tried, each with a rating out of 5.
- **Everything else**: notes, ideas and whatever I am working on at the moment.

The first reviews are on the way.
`,
  },
];
