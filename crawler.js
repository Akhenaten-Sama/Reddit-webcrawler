const axios = require('axios');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const fs = require('fs');
const path = require('path');

/**
 * Reddit Web Crawler
 * Crawls Reddit threads and saves post data to CSV files
 */

class RedditCrawler {
  constructor() {
    this.userAgent = 'Mozilla/5.0 (compatible; RedditCrawler/1.0)';
    this.baseUrl = 'https://www.reddit.com';
    this.outputDir = path.join(__dirname, 'output');
    
    // Create output directory if it doesn't exist
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * Fetch data from Reddit by adding .json to the URL
   * @param {string} url - The Reddit URL to crawl
   * @returns {Promise<Object>} - The JSON response from Reddit
   */
  async fetchRedditData(url) {
    try {
      // Add .json to the URL to get JSON response
      const jsonUrl = url.endsWith('.json') ? url : `${url}.json`;
      
      console.log(`Fetching data from: ${jsonUrl}`);
      
      const response = await axios.get(jsonUrl, {
        headers: {
          'User-Agent': this.userAgent
        },
        timeout: 30000, // 30 second timeout
        maxContentLength: 50 * 1024 * 1024, // 50MB limit
        maxBodyLength: 50 * 1024 * 1024 // 50MB limit
      });
      
      return response.data;
    } catch (error) {
      console.error(`Error fetching Reddit data: ${error.message}`);
      throw error;
    }
  }

  /**
   * Extract image URLs from a post
   * @param {Object} post - The post data
   * @returns {Array<string>} - Array of image URLs
   */
  extractImages(post) {
    const images = [];
    
    // Check for direct image URL
    if (post.url && (post.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) || post.url.includes('i.redd.it'))) {
      images.push(post.url);
    }
    
    // Check for preview images
    if (post.preview && post.preview.images) {
      post.preview.images.forEach(img => {
        if (img.source && img.source.url) {
          // Decode HTML entities in URL
          const decodedUrl = img.source.url.replace(/&amp;/g, '&');
          images.push(decodedUrl);
        }
      });
    }
    
    // Check for gallery images
    if (post.is_gallery && post.media_metadata) {
      Object.keys(post.media_metadata).forEach(key => {
        const media = post.media_metadata[key];
        if (media.s && media.s.u) {
          const decodedUrl = media.s.u.replace(/&amp;/g, '&');
          images.push(decodedUrl);
        }
      });
    }
    
    return [...new Set(images)]; // Remove duplicates
  }

  /**
   * Parse Reddit posts from the JSON response
   * @param {Object} data - The JSON response from Reddit
   * @returns {Array<Object>} - Array of parsed post objects
   */
  parsePosts(data) {
    const posts = [];
    
    try {
      // Handle subreddit listing
      if (Array.isArray(data)) {
        const listing = data[0];
        if (listing && listing.data && listing.data.children) {
          listing.data.children.forEach(child => {
            if (child.kind === 't3' && child.data) {
              posts.push(this.parsePost(child.data));
            }
          });
        }
      }
      // Handle single post or other structures
      else if (data.data && data.data.children) {
        data.data.children.forEach(child => {
          if (child.kind === 't3' && child.data) {
            posts.push(this.parsePost(child.data));
          }
        });
      }
    } catch (error) {
      console.error(`Error parsing posts: ${error.message}`);
    }
    
    return posts;
  }

  /**
   * Parse a single post
   * @param {Object} postData - The post data from Reddit
   * @returns {Object} - Parsed post object
   */
  parsePost(postData) {
    const images = this.extractImages(postData);
    
    return {
      id: postData.id || '',
      title: postData.title || '',
      author: postData.author || '',
      subreddit: postData.subreddit || '',
      url: postData.url || '',
      permalink: postData.permalink ? `${this.baseUrl}${postData.permalink}` : '',
      score: postData.score || 0,
      num_comments: postData.num_comments || 0,
      created_utc: postData.created_utc ? new Date(postData.created_utc * 1000).toISOString() : '',
      is_video: postData.is_video || false,
      is_self: postData.is_self || false,
      selftext: postData.selftext || '',
      thumbnail: postData.thumbnail || '',
      images: images.join(' | '),
      image_count: images.length,
      domain: postData.domain || ''
    };
  }

  /**
   * Save posts to CSV file
   * @param {Array<Object>} posts - Array of post objects
   * @param {string} filename - Output filename
   */
  async saveToCSV(posts, filename) {
    if (!posts || posts.length === 0) {
      console.log('No posts to save.');
      return;
    }

    const filepath = path.join(this.outputDir, filename);
    
    const csvWriter = createCsvWriter({
      path: filepath,
      header: [
        { id: 'id', title: 'Post ID' },
        { id: 'title', title: 'Title' },
        { id: 'author', title: 'Author' },
        { id: 'subreddit', title: 'Subreddit' },
        { id: 'url', title: 'URL' },
        { id: 'permalink', title: 'Permalink' },
        { id: 'score', title: 'Score' },
        { id: 'num_comments', title: 'Comments' },
        { id: 'created_utc', title: 'Created Date' },
        { id: 'is_video', title: 'Is Video' },
        { id: 'is_self', title: 'Is Self Post' },
        { id: 'selftext', title: 'Self Text' },
        { id: 'thumbnail', title: 'Thumbnail' },
        { id: 'images', title: 'Images' },
        { id: 'image_count', title: 'Image Count' },
        { id: 'domain', title: 'Domain' }
      ]
    });

    await csvWriter.writeRecords(posts);
    console.log(`✓ Successfully saved ${posts.length} posts to ${filepath}`);
  }

  /**
   * Crawl a Reddit URL and save to CSV
   * @param {string} url - The Reddit URL to crawl
   * @param {string} outputFilename - Optional custom output filename
   */
  async crawl(url, outputFilename = null) {
    try {
      console.log('Starting Reddit crawler...');
      console.log(`Target: ${url}`);
      
      // Fetch data from Reddit
      const data = await this.fetchRedditData(url);
      
      // Parse posts
      const posts = this.parsePosts(data);
      console.log(`Found ${posts.length} posts`);
      
      // Generate filename if not provided
      if (!outputFilename) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const subredditMatch = url.match(/\/r\/([^/]+)/);
        const subredditName = subredditMatch ? subredditMatch[1] : 'reddit';
        outputFilename = `${subredditName}_${timestamp}.csv`;
      }
      
      // Save to CSV
      await this.saveToCSV(posts, outputFilename);
      
      return posts;
    } catch (error) {
      console.error(`Crawl failed: ${error.message}`);
      throw error;
    }
  }
}

// Main execution
async function main() {
  const crawler = new RedditCrawler();
  
  // Get URL from command line arguments or use default
  const args = process.argv.slice(2);
  const url = args[0] || 'https://www.reddit.com/r/Blackskincare/';
  const outputFilename = args[1] || null;
  
  try {
    await crawler.crawl(url, outputFilename);
    console.log('\nCrawl completed successfully!');
  } catch (error) {
    console.error('\nCrawl failed:', error.message);
    process.exit(1);
  }
}

// Export for use as a module
module.exports = RedditCrawler;

// Run if called directly
if (require.main === module) {
  main();
}
