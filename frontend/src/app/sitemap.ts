import { MetadataRoute } from 'next';
import { client } from '@/lib/sanity';
import { groq } from 'next-sanity';

// Static routes from the app directory structure
const STATIC_PAGES = [
    '',
    '/about',
    '/contact',
    '/media',
    '/news',
    '/football',
    '/business',
    '/leagues',
];

// The leagues defined in the leagues page
const ALL_LEAGUES = [
    'kenya-premier-league',
    'tanzainia-ligi-kuu-bara',
    'uganda-premier-league',
    'england-premier-league',
    'spain-la-liga',
    'italy-serie-a',
    'germany-bundesliga',
    'france-ligue-1',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://sportykenya.co.ke';

    // Fetch all articles to generate dynamic paths
    let articles = [];
    try {
        articles = await client.fetch(groq`*[
            _type in ["newsArticle", "footballArticle", "kenyanSportsArticle"]
        ] {
            _type,
            "slug": slug.current,
            publishedAt,
            _updatedAt
        }`);
    } catch (error) {
        console.error('Sitemap: Error fetching articles:', error);
    }

    // Fetch all categories
    let categories = [];
    try {
        categories = await client.fetch(groq`*[_type == "category"] {
            "slug": slug.current,
            _updatedAt
        }`);
    } catch (error) {
        console.error('Sitemap: Error fetching categories:', error);
    }

    const sitemap: MetadataRoute.Sitemap = [
        // 1. Static Pages
        ...STATIC_PAGES.map((path) => ({
            url: `${baseUrl}${path}`,
            lastModified: new Date(),
            changeFrequency: (path === '' ? 'daily' : 'weekly') as 'daily' | 'weekly',
            priority: path === '' ? 1.0 : 0.8,
        })),

        // 2. League Pages
        ...ALL_LEAGUES.map((slug) => ({
            url: `${baseUrl}/leagues/${slug}`,
            lastModified: new Date(),
            changeFrequency: 'daily' as 'daily',
            priority: 0.8,
        })),

        // 3. Category Pages
        ...categories.map((cat: any) => ({
            url: `${baseUrl}/${cat.slug}`,
            lastModified: new Date(cat._updatedAt || new Date()),
            changeFrequency: 'weekly' as 'weekly',
            priority: 0.7,
        })),

        // 4. Dynamic Article Pages
        ...articles.map((article: any) => {
            let path = '/news/';
            if (article._type === 'footballArticle') path = '/football/';
            if (article._type === 'kenyanSportsArticle') path = '/kenyan-sports/';

            return {
                url: `${baseUrl}${path}${article.slug}`,
                lastModified: new Date(article._updatedAt || article.publishedAt || new Date()),
                changeFrequency: 'monthly' as 'monthly',
                priority: 0.6,
            };
        }),
    ];

    return sitemap;
}
