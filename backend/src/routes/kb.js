import { Router } from 'express';
import prisma from '../config/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/kb - Obtener artículos públicos (sin auth)
router.get('/', async (req, res, next) => {
  try {
    const { category, search } = req.query;
    
    const where = { isPublic: true };
    
    if (category) {
      where.category = category;
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    const articles = await prisma.knowledgeBase.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        category: true,
        views: true,
        createdAt: true
      }
    });
    
    res.json(articles);
  } catch (error) {
    next(error);
  }
});

// GET /api/kb/categories - Obtener categorías
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await prisma.knowledgeBase.groupBy({
      by: ['category'],
      where: { isPublic: true },
      _count: { id: true }
    });
    
    res.json(categories.map(c => ({
      name: c.category,
      count: c._count.id
    })));
  } catch (error) {
    next(error);
  }
});

// GET /api/kb/:id - Obtener artículo específico
router.get('/:id', async (req, res, next) => {
  try {
    const article = await prisma.knowledgeBase.findUnique({
      where: { id: req.params.id }
    });
    
    if (!article) {
      return res.status(404).json({ error: 'Artículo no encontrado' });
    }
    
    await prisma.knowledgeBase.update({
      where: { id: req.params.id },
      data: { views: { increment: 1 } }
    });
    
    res.json(article);
  } catch (error) {
    next(error);
  }
});

// POST /api/kb - Crear artículo (solo admin)
router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { title, content, category, isPublic } = req.body;
    
    const article = await prisma.knowledgeBase.create({
      data: {
        title,
        content,
        category,
        isPublic: isPublic || false
      }
    });
    
    res.status(201).json(article);
  } catch (error) {
    next(error);
  }
});

// PUT /api/kb/:id - Actualizar artículo (solo admin)
router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { title, content, category, isPublic } = req.body;
    
    const article = await prisma.knowledgeBase.update({
      where: { id: req.params.id },
      data: {
        title,
        content,
        category,
        isPublic
      }
    });
    
    res.json(article);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/kb/:id - Eliminar artículo (solo admin)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    await prisma.knowledgeBase.delete({
      where: { id: req.params.id }
    });
    
    res.json({ message: 'Artículo eliminado' });
  } catch (error) {
    next(error);
  }
});

export default router;