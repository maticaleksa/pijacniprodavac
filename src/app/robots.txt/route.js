// Create: src/app/robots.txt/route.js
export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  
  const robotsTxt = `User-agent: *
Allow: /
Allow: /product/*

Disallow: /admin
Disallow: /api/*
Disallow: /_next/*

Sitemap: ${baseUrl}/sitemap.xml
`;

  return new Response(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain',
    },
  });
}