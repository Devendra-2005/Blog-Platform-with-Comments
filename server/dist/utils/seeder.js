import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Blog } from '../models/Blog.js';
import { Comment } from '../models/Comment.js';
dotenv.config();
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blogify';
export const seedDatabase = async () => {
    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(mongoURI);
        }
        console.log('🌱 Seeding MongoDB Database...');
        // Clear existing collections
        await User.deleteMany({});
        await Category.deleteMany({});
        await Blog.deleteMany({});
        await Comment.deleteMany({});
        // Create Admin and Regular Users
        const adminPassword = await bcrypt.hash('admin123', 10);
        const userPassword = await bcrypt.hash('user123', 10);
        const admin = await User.create({
            name: 'Alex Rivera',
            email: 'admin@blogify.com',
            password: adminPassword,
            role: 'admin',
            profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
            bio: 'Lead Architect & Technical Writer. Exploring Cloud Native Systems, AI, and Next-Gen Web Tech.',
        });
        const user = await User.create({
            name: 'Sophia Chen',
            email: 'user@blogify.com',
            password: userPassword,
            role: 'user',
            profileImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400',
            bio: 'Full Stack Engineer & UI/UX enthusiast crafting modern web applications.',
        });
        // Create Categories
        const techCat = await Category.create({
            name: 'Technology',
            slug: 'technology',
            description: 'Latest innovations, software trends, and tech hardware.',
            color: '#0284c7',
            icon: 'Cpu',
        });
        const progCat = await Category.create({
            name: 'Programming',
            slug: 'programming',
            description: 'Coding tutorials, framework deep-dives, and clean architecture.',
            color: '#8b5cf6',
            icon: 'Code',
        });
        const aiCat = await Category.create({
            name: 'Artificial Intelligence',
            slug: 'artificial-intelligence',
            description: 'LLMs, Machine Learning models, and generative intelligence.',
            color: '#ec4899',
            icon: 'Bot',
        });
        // Create Blogs
        const blog1 = await Blog.create({
            title: 'Building Production-Ready Full Stack Apps with React 18 & Node.js',
            subtitle: 'A step-by-step masterclass on enterprise architecture, JWT security, and state management.',
            slug: 'building-production-ready-full-stack-apps-react-18-nodejs',
            coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=1200',
            content: `<h2>Introduction to Modern Full-Stack Engineering</h2><p>Building modern web applications requires a holistic view of performance, security, and developer ergonomics. In this guide, we dive deep into building scalable architectures using <strong>React 18</strong>, <strong>TypeScript</strong>, and <strong>Node.js</strong>.</p><h3>Key Architectural Pillars</h3><ul><li><strong>Clean Architecture:</strong> Decouple view components from business services.</li><li><strong>Secure JWT Sessions:</strong> Enforce strict HTTP headers and HTTP-only cookies.</li><li><strong>Optimized Rendering:</strong> Leverage concurrent React features to keep frame rates high.</li></ul>`,
            category: progCat._id,
            tags: ['React', 'TypeScript', 'NodeJS', 'FullStack'],
            author: admin._id,
            status: 'published',
            viewsCount: 1420,
            readingTime: 6,
        });
        const blog2 = await Blog.create({
            title: 'The Rise of Generative AI Agents in Autonomous Code Generation',
            subtitle: 'How AI subagents and tool calling are redefining human-computer collaboration.',
            slug: 'the-rise-of-generative-ai-agents-in-autonomous-code-generation',
            coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
            content: `<h2>The Paradigm Shift in Software Development</h2><p>Artificial Intelligence is no longer just autocomplete for text; it has evolved into <strong>autonomous agentic execution</strong> capable of analyzing requirements, planning implementations, and executing multi-step tasks.</p>`,
            category: aiCat._id,
            tags: ['Artificial Intelligence', 'LLM', 'Agents'],
            author: user._id,
            status: 'published',
            viewsCount: 2850,
            readingTime: 8,
        });
        // Create Comments
        await Comment.create({
            blog: blog1._id,
            author: user._id,
            content: 'This masterclass is incredibly detailed! The section on JWT security and layered error handling cleared up so many doubts.',
        });
        console.log('✅ Database Seeding Completed Successfully!');
    }
    catch (error) {
        console.error('❌ Seeding Error:', error);
    }
};
