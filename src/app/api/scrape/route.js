// src/app/api/scrape/route.js

// Helper function to clean AliExpress URL
function cleanAliExpressUrl(url) {
  try {
    const urlObj = new URL(url);
    // Keep only essential parameters
    const essentialParams = ['spm'];
    const newUrl = new URL(urlObj.origin + urlObj.pathname);
    
    for (const [key, value] of urlObj.searchParams) {
      if (essentialParams.includes(key)) {
        newUrl.searchParams.set(key, value);
      }
    }
    
    return newUrl.toString();
  } catch (e) {
    return url; // Return original if URL parsing fails
  }
}

export async function POST(request) {
  try {
    const { url } = await request.json();

    if (!url || !url.includes('aliexpress')) {
      return Response.json(
        { error: 'Invalid AliExpress URL' },
        { status: 400 }
      );
    }

    // Clean the URL - remove tracking parameters but keep essential ones
    const cleanUrl = cleanAliExpressUrl(url);
    console.log('Cleaned URL:', cleanUrl);

    // Fetch the page with better headers
    const response = await fetch(cleanUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"Windows"',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Upgrade-Insecure-Requests': '1',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    console.log('HTML length:', html.length);

    // Extract product data using improved patterns
    const extractData = (html) => {
      const data = {};

      console.log('Starting data extraction...');

      // Extract title - multiple patterns
      const titlePatterns = [
        /<title[^>]*>([^<]+)<\/title>/i,
        /"title":"([^"]+)"/i,
        /"productTitle":"([^"]+)"/i,
        /property="og:title"\s+content="([^"]+)"/i,
        /"subject":"([^"]+)"/i,
        /data-spm-anchor-id="[^"]*title[^"]*"[^>]*>([^<]+)</i
      ];

      for (let i = 0; i < titlePatterns.length; i++) {
        const match = html.match(titlePatterns[i]);
        if (match && match[1]) {
          data.title = match[1]
            .replace(/\s*-\s*AliExpress.*$/i, '')
            .replace(/\s*\|\s*.*$/i, '')
            .replace(/\\"/g, '"')
            .replace(/&#x27;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
            .trim();
          
          if (data.title && data.title.length > 10) {
            console.log('Title found with pattern', i + 1, ':', data.title);
            break;
          }
        }
      }

      // Extract price - improved patterns
      const pricePatterns = [
        /"minAmount":"([^"]+)"/,
        /"price":"([^"]+)"/,
        /"formattedPrice":"([^"]+)"/,
        /"actMinPrice":"([^"]+)"/,
        /"salePrice":"([^"]+)"/,
        /property="product:price:amount"\s+content="([^"]+)"/,
        /class="[^"]*price[^"]*"[^>]*>\s*[€$£¥₹]?([0-9.,]+)/i,
        /data-spm-anchor-id="[^"]*price[^"]*"[^>]*>\s*[€$£¥₹]?([0-9.,]+)/i
      ];

      for (const pattern of pricePatterns) {
        const match = html.match(pattern);
        if (match && match[1]) {
          let price = match[1].replace(/[^\d.,]/g, '');
          if (price && price.length > 0) {
            // Handle European decimal format
            if (price.includes(',') && !price.includes('.')) {
              price = price.replace(',', '.');
            }
            data.price = '€' + price;
            console.log('Price found:', data.price);
            break;
          }
        }
      }

      // Extract main image - improved patterns
      const imagePatterns = [
        /property="og:image"\s+content="([^"]+)"/i,
        /"imagePathList":\s*\["([^"]+)"/,
        /"mainPicList":\s*\[{"url":"([^"]+)"/,
        /"bigPicUrl":"([^"]+)"/,
        /"imageUrl":"([^"]+)"/,
        /"mainImage":"([^"]+)"/
      ];

      for (const pattern of imagePatterns) {
        const match = html.match(pattern);
        if (match && match[1]) {
          let imageUrl = match[1]
            .replace(/\\u002F/g, '/')
            .replace(/\\_\d+x\d+\./g, '.')
            .replace(/\\"/g, '"');
          
          if (!imageUrl.startsWith('http')) {
            imageUrl = 'https:' + imageUrl;
          }
          
          data.image = imageUrl;
          console.log('Image found:', data.image);
          break;
        }
      }

      // Extract description - improved patterns
      const descPatterns = [
        /property="og:description"\s+content="([^"]+)"/i,
        /"description":"([^"]+)"/,
        /"productDescription":"([^"]+)"/,
        /"subject":"([^"]+)"/
      ];

      for (const pattern of descPatterns) {
        const match = html.match(pattern);
        if (match && match[1]) {
          data.description = match[1]
            .replace(/\\n/g, ' ')
            .replace(/\\"/g, '"')
            .replace(/\s+/g, ' ')
            .trim();
          
          if (data.description.length > 50) {
            data.description = data.description.substring(0, 200) + '...';
            console.log('Description found');
            break;
          }
        }
      }

      // Extract seller info
      const sellerPatterns = [
        /"storeName":"([^"]+)"/,
        /"sellerName":"([^"]+)"/,
        /"shopName":"([^"]+)"/
      ];

      for (const pattern of sellerPatterns) {
        const match = html.match(pattern);
        if (match && match[1]) {
          data.seller = match[1].replace(/\\"/g, '"');
          break;
        }
      }

      // Extract rating
      const ratingPatterns = [
        /"averageStar":"([^"]+)"/,
        /"avgEvaluation":"([^"]+)"/,
        /"rating":"([^"]+)"/
      ];

      for (const pattern of ratingPatterns) {
        const match = html.match(pattern);
        if (match && match[1]) {
          data.rating = match[1];
          break;
        }
      }

      // Extract review count
      const reviewPatterns = [
        /"totalValidNum":"([^"]+)"/,
        /"reviewCount":"([^"]+)"/,
        /"totalEvaluation":"([^"]+)"/
      ];

      for (const pattern of reviewPatterns) {
        const match = html.match(pattern);
        if (match && match[1]) {
          data.reviews = match[1];
          break;
        }
      }

      // Extract product ID from URL
      const idMatch = cleanUrl.match(/\/(\d+)\.html/);
      if (idMatch) {
        data.productId = 'AE_' + idMatch[1];
      }

      console.log('Extraction complete. Data found:', Object.keys(data));
      return data;
    };

    const extractedData = extractData(html);

    // Improved validation - try to extract at least something useful
    if (!extractedData.title || extractedData.title.length < 5) {
      // Try to create a fallback title from URL
      const urlMatch = cleanUrl.match(/\/(\d+)\.html/);
      if (urlMatch) {
        extractedData.title = `AliExpress Product ${urlMatch[1]}`;
        console.log('Using fallback title:', extractedData.title);
      } else {
        return Response.json(
          { 
            error: 'Could not extract product information. This could be due to:\n• Page protection or anti-bot measures\n• Different page structure\n• Network issues\n\nTry with a different AliExpress product URL.',
            debug: {
              htmlLength: html.length,
              hasTitle: html.includes('<title'),
              hasJson: html.includes('"title"'),
              url: cleanUrl
            }
          },
          { status: 400 }
        );
      }
    }

    // Prepare product data (but don't save to database yet)
    const productData = {
      title: extractedData.title || 'AliExpress Product',
      price: extractedData.price || '€0.00',
      originalPrice: extractedData.originalPrice || null,
      image: extractedData.image || 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop',
      description: extractedData.description || 'Product description not available. Please check the original listing for more details.',
      productId: extractedData.productId || 'AE_' + Math.random().toString(36).substr(2, 9),
      seller: extractedData.seller || 'AliExpress Seller',
      shipping: 'Free shipping',
      rating: extractedData.rating || '4.0',
      reviews: extractedData.reviews || '100',
      url: cleanUrl,
      scrapedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    console.log('Product scraped successfully:', productData);

    // Return scraped data for user to edit before saving
    return Response.json({ 
      success: true, 
      product: productData,
      message: 'Product scraped successfully! Review and edit the details before saving.',
      debug: {
        extractedFields: Object.keys(extractedData).filter(key => extractedData[key]),
        originalUrl: url,
        cleanedUrl: cleanUrl
      }
    });

  } catch (error) {
    console.error('Scraping error:', error);
    
    // Provide more helpful error messages based on error type
    let errorMessage = 'Failed to scrape product data.';
    
    if (error.message.includes('fetch')) {
      errorMessage = 'Network error: Could not connect to AliExpress. Please check your internet connection and try again.';
    } else if (error.message.includes('404')) {
      errorMessage = 'Product not found: The AliExpress URL appears to be invalid or the product has been removed.';
    } else if (error.message.includes('403') || error.message.includes('blocked')) {
      errorMessage = 'Access denied: AliExpress is blocking automated requests. Try again in a few minutes or use a different product.';
    } else if (error.message.includes('timeout')) {
      errorMessage = 'Request timeout: The page took too long to load. Please try again.';
    }
    
    return Response.json(
      { 
        error: errorMessage,
        details: error.message,
        suggestions: [
          'Try a different AliExpress product URL',
          'Wait a few minutes before trying again',
          'Make sure the URL is from aliexpress.com',
          'Check that the product is still available'
        ]
      },
      { status: 500 }
    );
  }
}