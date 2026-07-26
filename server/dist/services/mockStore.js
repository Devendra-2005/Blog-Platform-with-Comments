import bcrypt from 'bcryptjs';
class MockStore {
    isUsingMock = false;
    users = [];
    categories = [];
    blogs = [];
    comments = [];
    constructor() {
        this.initSeeds();
    }
    async initSeeds() {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const hashedUserPassword = await bcrypt.hash('user123', 10);
        const adminUser = {
            _id: 'user_admin_001',
            name: 'Alex Rivera',
            email: 'admin@blogify.com',
            password: hashedPassword,
            role: 'admin',
            profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
            bio: 'Lead Architect & Technical Writer. Exploring Cloud Native Systems, AI, and Next-Gen Web Tech.',
            bookmarks: ['blog_001', 'blog_003'],
            createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const regularUser = {
            _id: 'user_regular_002',
            name: 'Sophia Chen',
            email: 'user@blogify.com',
            password: hashedUserPassword,
            role: 'user',
            profileImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
            bio: 'Full Stack Engineer & UI/UX enthusiast crafting modern web applications.',
            bookmarks: ['blog_002'],
            createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const techAuthor = {
            _id: 'user_author_003',
            name: 'Marcus Vance',
            email: 'marcus@blogify.com',
            password: hashedUserPassword,
            role: 'user',
            profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
            bio: 'DevOps wizard and AI researcher. Writing about scalable microservices.',
            bookmarks: [],
            createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
            updatedAt: new Date().toISOString(),
        };
        this.users = [adminUser, regularUser, techAuthor];
        this.categories = [
            {
                _id: 'cat_tech',
                name: 'Technology',
                slug: 'technology',
                description: 'Latest innovations, software trends, and tech hardware.',
                color: '#0284c7',
                icon: 'Cpu',
                createdAt: new Date().toISOString(),
            },
            {
                _id: 'cat_prog',
                name: 'Programming',
                slug: 'programming',
                description: 'Coding tutorials, framework deep-dives, and clean architecture.',
                color: '#8b5cf6',
                icon: 'Code',
                createdAt: new Date().toISOString(),
            },
            {
                _id: 'cat_ai',
                name: 'Artificial Intelligence',
                slug: 'artificial-intelligence',
                description: 'LLMs, Machine Learning models, and generative intelligence.',
                color: '#ec4899',
                icon: 'Bot',
                createdAt: new Date().toISOString(),
            },
            {
                _id: 'cat_biz',
                name: 'Business',
                slug: 'business',
                description: 'Startup strategies, entrepreneurship, and digital economics.',
                color: '#f59e0b',
                icon: 'TrendingUp',
                createdAt: new Date().toISOString(),
            },
            {
                _id: 'cat_lifestyle',
                name: 'Lifestyle',
                slug: 'lifestyle',
                description: 'Productivity hacks, remote work life, and personal growth.',
                color: '#10b981',
                icon: 'Smile',
                createdAt: new Date().toISOString(),
            },
        ];
        this.blogs = [
            {
                _id: 'blog_001',
                title: 'Building Production-Ready Full Stack Apps with React 18 & Node.js',
                subtitle: 'A step-by-step masterclass on enterprise architecture, JWT security, and state management.',
                slug: 'building-production-ready-full-stack-apps-react-18-nodejs',
                coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1200',
                content: `<h2>Introduction to Modern Full-Stack Engineering</h2><p>Building modern web applications requires a holistic view of performance, security, and developer ergonomics. In this guide, we dive deep into building scalable architectures using <strong>React 18</strong>, <strong>TypeScript</strong>, and <strong>Node.js</strong>.</p><h3>Key Architectural Pillars</h3><ul><li><strong>Clean Architecture:</strong> Decouple view components from business services.</li><li><strong>Secure JWT Sessions:</strong> Enforce strict HTTP headers and HTTP-only cookies.</li><li><strong>Optimized Rendering:</strong> Leverage concurrent React features to keep frame rates high.</li></ul><blockquote>"Great code is its own best documentation."</blockquote><p>Check out our codebase repository to experiment with these patterns firsthand!</p>`,
                category: 'cat_prog',
                tags: ['React', 'TypeScript', 'NodeJS', 'FullStack', 'WebDev'],
                author: 'user_admin_001',
                status: 'published',
                viewsCount: 1420,
                readingTime: 6,
                createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
                updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
            },
            {
                _id: 'blog_002',
                title: 'The Rise of Generative AI Agents in Autonomous Code Generation',
                subtitle: 'How AI subagents and tool calling are redefining human-computer collaboration.',
                slug: 'the-rise-of-generative-ai-agents-in-autonomous-code-generation',
                coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
                content: `<h2>The Paradigm Shift in Software Development</h2><p>Artificial Intelligence is no longer just autocomplete for text; it has evolved into <strong>autonomous agentic execution</strong> capable of analyzing requirements, planning implementations, and executing multi-step tasks.</p><h3>Core Capabilities of AI Agents</h3><ol><li><strong>Autonomous Planning:</strong> Breaking complex goals into verifiable steps.</li><li><strong>Tool Calling:</strong> Reading file systems, executing tests, and managing databases.</li><li><strong>Self-Correction:</strong> Diagnosing stack traces and repairing bugs automatically.</li></ol><p>As software engineers, our role is transitioning from syntax writers to systemic architects and code reviewers.</p>`,
                category: 'cat_ai',
                tags: ['Artificial Intelligence', 'LLM', 'Agents', 'FutureOfWork'],
                author: 'user_author_003',
                status: 'published',
                viewsCount: 2850,
                readingTime: 8,
                createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
                updatedAt: new Date().toISOString(),
            },
            {
                _id: 'blog_003',
                title: 'Mastering Tailwind CSS & Glassmorphism Aesthetics in 2026',
                subtitle: 'Crafting mesmerizing visual interfaces with backdrop blurs, gradients, and micro-interactions.',
                slug: 'mastering-tailwind-css-glassmorphism-aesthetics-2026',
                coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=1200',
                content: `<h2>Elevating Design Aesthetics</h2><p>User experience starts with a compelling first impression. By leveraging utility-first CSS and modern browser capabilities like <code>backdrop-filter</code>, we can create sleek, tactile digital experiences.</p><h3>Glassmorphism Rules</h3><p>To achieve a natural glass effect without sacrificing legibility:</p><ul><li>Use translucent background fills (e.g. <code>bg-white/10</code> or <code>bg-slate-900/60</code>).</li><li>Apply subtle borders with white/black opacity.</li><li>Include high-contrast typography and drop shadows.</li></ul>`,
                category: 'cat_tech',
                tags: ['TailwindCSS', 'UI/UX', 'Frontend', 'Design'],
                author: 'user_regular_002',
                status: 'published',
                viewsCount: 940,
                readingTime: 4,
                createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
                updatedAt: new Date().toISOString(),
            },
            {
                _id: 'blog_004',
                title: 'Draft Article: Scaling Microservices with Redis Caching',
                subtitle: 'Internal notes on latency reduction and distributed lock patterns.',
                slug: 'draft-article-scaling-microservices-redis-caching',
                coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200',
                content: `<h2>Draft Notes</h2><p>This is a draft blog post currently being edited. Only the author should see this in their drafts tab.</p>`,
                category: 'cat_tech',
                tags: ['Redis', 'Backend', 'SystemDesign'],
                author: 'user_admin_001',
                status: 'draft',
                viewsCount: 12,
                readingTime: 3,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            }
        ];
        this.comments = [
            {
                _id: 'comm_001',
                blog: 'blog_001',
                author: 'user_regular_002',
                content: 'This masterclass is incredibly detailed! The section on JWT security and layered error handling cleared up so many doubts.',
                parentComment: null,
                createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
                updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
            },
            {
                _id: 'comm_002',
                blog: 'blog_001',
                author: 'user_admin_001',
                content: 'Glad you found it helpful, Sophia! Let me know if you want a follow-up on WebSocket real-time updates.',
                parentComment: 'comm_001',
                createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
                updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
            },
            {
                _id: 'comm_003',
                blog: 'blog_002',
                author: 'user_regular_002',
                content: 'AI agents are definitely transforming how we approach software scaffolding and rapid prototyping.',
                parentComment: null,
                createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
                updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
            }
        ];
    }
}
export const mockStore = new MockStore();
