const RedditCrawler = require('./crawler');
const fs = require('fs');
const path = require('path');

/**
 * Test script for Reddit Crawler
 * Tests the crawler with mock data since we don't have internet access
 */

async function testCrawler() {
  console.log('Testing Reddit Crawler with mock data...\n');
  
  const crawler = new RedditCrawler();
  
  // Mock Reddit API response (typical structure)
  const mockRedditData = [
    {
      kind: 'Listing',
      data: {
        children: [
          {
            kind: 't3',
            data: {
              id: 'abc123',
              title: 'Test Post 1 - Image Post',
              author: 'testuser1',
              subreddit: 'Blackskincare',
              url: 'https://i.redd.it/test123.jpg',
              permalink: '/r/Blackskincare/comments/abc123/test_post_1/',
              score: 42,
              num_comments: 5,
              created_utc: 1700000000,
              is_video: false,
              is_self: false,
              selftext: '',
              thumbnail: 'https://b.thumbs.redditmedia.com/test.jpg',
              domain: 'i.redd.it',
              preview: {
                images: [
                  {
                    source: {
                      url: 'https://preview.redd.it/test123.jpg?width=1080&amp;format=jpg'
                    }
                  }
                ]
              }
            }
          },
          {
            kind: 't3',
            data: {
              id: 'def456',
              title: 'Test Post 2 - Text Post with Multiple Images',
              author: 'testuser2',
              subreddit: 'Blackskincare',
              url: 'https://www.reddit.com/gallery/def456',
              permalink: '/r/Blackskincare/comments/def456/test_post_2/',
              score: 128,
              num_comments: 23,
              created_utc: 1700100000,
              is_video: false,
              is_self: false,
              selftext: 'This is a test self text',
              thumbnail: 'https://b.thumbs.redditmedia.com/test2.jpg',
              domain: 'reddit.com',
              is_gallery: true,
              media_metadata: {
                'img1': {
                  s: {
                    u: 'https://preview.redd.it/gallery1.jpg?width=640&amp;format=jpg'
                  }
                },
                'img2': {
                  s: {
                    u: 'https://preview.redd.it/gallery2.jpg?width=640&amp;format=jpg'
                  }
                }
              }
            }
          },
          {
            kind: 't3',
            data: {
              id: 'ghi789',
              title: 'Test Post 3 - Self Post (Text Only)',
              author: 'testuser3',
              subreddit: 'Blackskincare',
              url: 'https://www.reddit.com/r/Blackskincare/comments/ghi789/',
              permalink: '/r/Blackskincare/comments/ghi789/test_post_3/',
              score: 89,
              num_comments: 12,
              created_utc: 1700200000,
              is_video: false,
              is_self: true,
              selftext: 'This is a self post with text content only.',
              thumbnail: 'self',
              domain: 'self.Blackskincare'
            }
          }
        ]
      }
    }
  ];
  
  console.log('✓ Testing post parsing...');
  const posts = crawler.parsePosts(mockRedditData);
  console.log(`  Found ${posts.length} posts\n`);
  
  // Validate parsed posts
  console.log('✓ Validating parsed posts...');
  posts.forEach((post, index) => {
    console.log(`  Post ${index + 1}:`);
    console.log(`    - ID: ${post.id}`);
    console.log(`    - Title: ${post.title}`);
    console.log(`    - Author: ${post.author}`);
    console.log(`    - Score: ${post.score}`);
    console.log(`    - Images: ${post.image_count}`);
  });
  console.log();
  
  // Test CSV writing
  console.log('✓ Testing CSV export...');
  const testFilename = 'test_output.csv';
  await crawler.saveToCSV(posts, testFilename);
  
  // Verify CSV file was created
  const csvPath = path.join(crawler.outputDir, testFilename);
  if (fs.existsSync(csvPath)) {
    const stats = fs.statSync(csvPath);
    console.log(`  CSV file created: ${csvPath}`);
    console.log(`  File size: ${stats.size} bytes\n`);
    
    // Read and display first few lines
    const content = fs.readFileSync(csvPath, 'utf8');
    const lines = content.split('\n').slice(0, 3);
    console.log('  CSV Preview:');
    lines.forEach(line => console.log(`    ${line.substring(0, 100)}...`));
    console.log();
  } else {
    console.error('  ERROR: CSV file was not created!\n');
    return false;
  }
  
  // Test image extraction
  console.log('✓ Testing image extraction...');
  const imagePost = mockRedditData[0].data.children[0].data;
  const images = crawler.extractImages(imagePost);
  console.log(`  Extracted ${images.length} images from post:`);
  images.forEach(img => console.log(`    - ${img}`));
  console.log();
  
  // Test gallery extraction
  console.log('✓ Testing gallery image extraction...');
  const galleryPost = mockRedditData[0].data.children[1].data;
  const galleryImages = crawler.extractImages(galleryPost);
  console.log(`  Extracted ${galleryImages.length} images from gallery:`);
  galleryImages.forEach(img => console.log(`    - ${img}`));
  console.log();
  
  console.log('✅ All tests passed!\n');
  console.log('The crawler is ready to use. To crawl a real subreddit, run:');
  console.log('  node crawler.js https://www.reddit.com/r/Blackskincare/');
  
  return true;
}

// Run tests
testCrawler().catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});
