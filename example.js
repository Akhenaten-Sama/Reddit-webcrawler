const RedditCrawler = require('./crawler');

/**
 * Example usage of the Reddit Crawler
 * This file demonstrates various ways to use the crawler
 */

async function examples() {
  const crawler = new RedditCrawler();

  // Example 1: Crawl a subreddit
  console.log('Example 1: Crawling r/Blackskincare');
  try {
    const posts = await crawler.crawl('https://www.reddit.com/r/Blackskincare/');
    console.log(`✓ Crawled ${posts.length} posts\n`);
  } catch (error) {
    console.error(`✗ Error: ${error.message}\n`);
  }

  // Example 2: Crawl with custom filename
  console.log('Example 2: Crawling r/pics with custom filename');
  try {
    const posts = await crawler.crawl('https://www.reddit.com/r/pics/', 'pics_posts.csv');
    console.log(`✓ Crawled ${posts.length} posts to pics_posts.csv\n`);
  } catch (error) {
    console.error(`✗ Error: ${error.message}\n`);
  }

  // Example 3: Crawl and process posts
  console.log('Example 3: Crawling and filtering posts with images');
  try {
    const posts = await crawler.crawl('https://www.reddit.com/r/photography/');
    const postsWithImages = posts.filter(post => post.image_count > 0);
    console.log(`✓ Found ${postsWithImages.length} posts with images out of ${posts.length} total\n`);
  } catch (error) {
    console.error(`✗ Error: ${error.message}\n`);
  }

  // Example 4: Crawl multiple subreddits
  console.log('Example 4: Crawling multiple subreddits');
  const subreddits = [
    'https://www.reddit.com/r/technology/',
    'https://www.reddit.com/r/science/',
    'https://www.reddit.com/r/programming/'
  ];

  for (const subreddit of subreddits) {
    try {
      const posts = await crawler.crawl(subreddit);
      console.log(`✓ Crawled ${posts.length} posts from ${subreddit}`);
      
      // Add a delay between requests to be respectful
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error(`✗ Error crawling ${subreddit}: ${error.message}`);
    }
  }
}

// Run examples
if (require.main === module) {
  examples().catch(error => {
    console.error('Example failed:', error);
    process.exit(1);
  });
}

module.exports = examples;
