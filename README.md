# Reddit Web Crawler

A Node.js web crawler for Reddit that extracts posts, images, and other details from subreddits and saves them to CSV files.

## Features

- 🔍 Crawl any Reddit subreddit or thread
- 📸 Extract image URLs (including galleries and previews)
- 💾 Save post details to CSV format
- 🛡️ Built-in rate limiting and error handling
- 📊 Exports comprehensive post data including:
  - Post ID, title, author, subreddit
  - URLs, permalinks, and domain
  - Score and comment count
  - Creation date
  - Image URLs and counts
  - Thumbnail and self-text

## Installation

1. Clone the repository:
```bash
git clone https://github.com/Akhenaten-Sama/Reddit-webcrawler.git
cd Reddit-webcrawler
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Basic Usage

Crawl a subreddit (defaults to r/Blackskincare):
```bash
npm start
```

### Custom Subreddit

Crawl any subreddit by providing the URL:
```bash
node crawler.js https://www.reddit.com/r/pics/
```

### Custom Output Filename

Specify a custom output filename:
```bash
node crawler.js https://www.reddit.com/r/gaming/ gaming_posts.csv
```

### Using as a Module

You can also use the crawler programmatically in your own Node.js projects:

```javascript
const RedditCrawler = require('./crawler');

async function example() {
  const crawler = new RedditCrawler();
  const posts = await crawler.crawl('https://www.reddit.com/r/technology/');
  console.log(`Crawled ${posts.length} posts`);
}

example();
```

## Output

The crawler creates an `output/` directory and saves CSV files with the following columns:

- **Post ID**: Unique Reddit post identifier
- **Title**: Post title
- **Author**: Username of the post author
- **Subreddit**: Name of the subreddit
- **URL**: Original URL posted
- **Permalink**: Direct link to the Reddit post
- **Score**: Post score (upvotes - downvotes)
- **Comments**: Number of comments
- **Created Date**: When the post was created (ISO format)
- **Is Video**: Whether the post is a video
- **Is Self Post**: Whether it's a text-only post
- **Self Text**: Text content of self posts
- **Thumbnail**: Thumbnail URL
- **Images**: Pipe-separated list of image URLs
- **Image Count**: Number of images found
- **Domain**: Source domain of the posted content

## Examples

### Crawl r/Blackskincare
```bash
node crawler.js https://www.reddit.com/r/Blackskincare/
```

### Crawl r/pics
```bash
node crawler.js https://www.reddit.com/r/pics/
```

### Crawl a specific post
```bash
node crawler.js https://www.reddit.com/r/AskReddit/comments/xyz123/
```

## Technical Details

- Uses Reddit's JSON API (adds `.json` to URLs)
- Respects Reddit's rate limits
- Handles various post types (images, galleries, videos, text)
- Extracts images from multiple sources (direct URLs, previews, galleries)
- No authentication required for public subreddits

## Dependencies

- [axios](https://www.npmjs.com/package/axios) - HTTP client for API requests
- [csv-writer](https://www.npmjs.com/package/csv-writer) - CSV file generation

## Requirements

- Node.js 14.x or higher
- npm 6.x or higher

## License

ISC

## Notes

- This crawler is intended for educational purposes and research
- Please respect Reddit's Terms of Service and API guidelines
- Use reasonable rate limiting when crawling multiple subreddits
- Some subreddits may be private or require authentication